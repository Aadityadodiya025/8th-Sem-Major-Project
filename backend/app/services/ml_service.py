import uuid
import json
import logging
import asyncio
from datetime import datetime, timezone
from typing import List, Dict, Any
from app.schemas.notes import KnowledgeGraphResponse, ConceptNode, SemanticEdge, Flashcard
from google import genai
from google.genai import types
from app.config import settings
from app.services.ai_utils import robust_gemini

logger = logging.getLogger(__name__)

# Maximum characters to process in a single Gemini call.
SINGLE_PASS_LIMIT = 30000
CHUNK_SIZE = 25000
CHUNK_OVERLAP = 500


class MLService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        if self.api_key:
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logger.error(f"Failed to load Gemini inside MLService: {e}")
                self.client = None
        else:
            self.client = None

    def _fallback_stub(self, text: str) -> Dict[str, Any]:
        """Return the old stub if API fails."""
        words = text.split()
        potential_concepts = [w.strip(".,!?;:()").capitalize() for w in words if len(w) > 5]
        unique_concepts = list(dict.fromkeys(potential_concepts))[:5]
        nodes = []
        edges = []
        for concept in unique_concepts:
            nodes.append(ConceptNode(id=f"node_{uuid.uuid4().hex[:6]}", label=concept, type="concept", relevance=0.85))
        if len(nodes) > 1:
            root_id = nodes[0].id
            for target_node in nodes[1:]:
                edges.append(SemanticEdge(id=f"edge_{uuid.uuid4().hex[:6]}", source=root_id, target=target_node.id, relationship="cites", weight=0.7))
        now = datetime.now(timezone.utc).isoformat()
        flashcards = [
            Flashcard(id=f"card_{uuid.uuid4().hex[:6]}", front=f"Summarize this note without AI.", back=text[:100]+"...", next_review=now)
        ]
        return {
            "summary": "[AI Parsing Failed] " + f"An overview of {', '.join(unique_concepts[:3])}...",
            "graph": KnowledgeGraphResponse(nodes=nodes, edges=edges),
            "flashcards": flashcards
        }

    def _chunk_text(self, text: str) -> List[str]:
        """Split text into overlapping chunks for processing, with a total count limit."""
        SCAN_CHUNK_SIZE = 20000 
        MAX_CHUNKS = 10  
        
        if len(text) <= SINGLE_PASS_LIMIT:
            return [text]
        
        all_chunks = []
        start = 0
        while start < len(text):
            end = start + SCAN_CHUNK_SIZE
            if end < len(text):
                para_break = text.rfind('\n\n', start + SCAN_CHUNK_SIZE // 2, end)
                if para_break > start:
                    end = para_break
            
            all_chunks.append(text[start:end].strip())
            start = end - CHUNK_OVERLAP
            if start < 0: break
            
        if len(all_chunks) > MAX_CHUNKS:
            logger.info(f"Oversized document ({len(all_chunks)} chunks). Sampling...")
            sampled = []
            sampled.extend(all_chunks[:2])
            mid_idx = len(all_chunks) // 2
            sampled.extend(all_chunks[mid_idx-2:mid_idx+2])
            sampled.extend(all_chunks[-2:])
            return sampled[:MAX_CHUNKS]
        
        return [c for c in all_chunks if c]

    def _safe_json_parse(self, text: str) -> Dict[str, Any]:
        """Safely parse JSON from LLM output."""
        cleaned = text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[-1] if "\n" in cleaned else cleaned
            if cleaned.endswith("```"):
                cleaned = cleaned.rsplit("```", 1)[0]
        try:
            return json.loads(cleaned)
        except Exception as e:
            logger.warning(f"Failed to parse LLM JSON: {e}. Text: {text[:200]}...")
            return {}

    def _safe_float(self, val: Any, default: float = 1.0) -> float:
        """Safely convert value to float."""
        try:
            if val is None: return default
            return float(val)
        except (ValueError, TypeError):
            return default

    def _analyze_single_chunk(self, text: str, chunk_index: int = 0, total_chunks: int = 1) -> Dict[str, Any]:
        """Analyze a single chunk of text using Gemini with robust retry/failover."""
        chunk_context = ""
        if total_chunks > 1:
            chunk_context = f"\n\nNOTE: This is chunk {chunk_index + 1} of {total_chunks} from a larger document. Analyze this section thoroughly.\n"
        
        prompt = f"""
        You are a Deep Knowledge Analyzer. Analyze the following notes and extract crucial information.
        Return ONLY a JSON object exactly matching this schema:
        {{
          "summary": "A fully comprehensive 2-4 sentence summary of the entire text.",
          "reconstructed_content": "A cleaned, reconstructed version of the input text. Fix broken line endings, rejoin paragraphs, repair OCR artifacts, and format mathematical formulas clearly. Use clean Markdown formatting.",
          "nodes": [
            {{"id": "unique_string_id", "label": "Key Concept Name", "relevance": 0.9}}
          ],
          "edges": [
            {{"source": "id_of_source_node", "target": "id_of_target_node", "relationship": "how they connect", "weight": 0.8}}
          ],
          "flashcards": [
            {{"front": "A difficult test question about the text?", "back": "The exact factual answer."}}
          ]
        }}
        
        Rules:
        - Extract max 8 nodes and max 10 edges. 
        - Ensure all 'source' and 'target' in edges correspond to 'id' fields in nodes.
        - Create 3 to 5 challenging flashcards.
        - The 'reconstructed_content' should look like a professional set of notes.
        {chunk_context}
        Text to analyze:
        {text}"""

        try:
            response = robust_gemini.generate_content_sync(
                client=self.client,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )
            return self._safe_json_parse(response.text)
        except Exception as e:
            logger.error(f"Gemini chunk analysis failed: {e}")
            return {}

    def _merge_chunk_results(self, chunk_results: List[Dict], original_text: str) -> Dict[str, Any]:
        """Merge results from multiple chunk analyses into a single unified result."""
        all_summaries = []
        all_nodes = []
        all_edges = []
        all_flashcards = []
        all_reconstructed = []

        for result in chunk_results:
            if not result or not isinstance(result, dict):
                continue
            all_summaries.append(result.get("summary", ""))
            all_nodes.extend(result.get("nodes", []))
            all_edges.extend(result.get("edges", []))
            all_flashcards.extend(result.get("flashcards", []))
            if result.get("reconstructed_content"):
                all_reconstructed.append(result["reconstructed_content"])

        seen_labels = {}
        unique_nodes = []
        for node in all_nodes:
            if not isinstance(node, dict): continue
            label_lower = str(node.get("label", "")).lower()
            if label_lower not in seen_labels:
                node_id = node.get("id") or f"node_{uuid.uuid4().hex[:6]}"
                seen_labels[label_lower] = node_id
                node["id"] = node_id
                unique_nodes.append(node)
        
        valid_node_ids = {n.get("id") for n in unique_nodes}
        valid_edges = []
        for e in all_edges:
            if not isinstance(e, dict): continue
            if e.get("source") in valid_node_ids and e.get("target") in valid_node_ids:
                valid_edges.append(e)

        merged_summary = " ".join(all_summaries[:15]) 
        if self.client and len(chunk_results) > 1:
            try:
                summary_context = "\n".join([f"- Part {i+1}: {s}" for i, s in enumerate(all_summaries[:10])])
                merge_prompt = f"Summarize the main points from these document parts into one cohesive, professional overview (3-5 sentences):\n\n{summary_context}"
                
                response = robust_gemini.generate_content_sync(
                    client=self.client,
                    contents=merge_prompt,
                    config=types.GenerateContentConfig(max_output_tokens=1024)
                )
                merged_summary = response.text.strip()
            except Exception as e:
                logger.warning(f"Merge summary failed: {e}")

        return {
            "summary": merged_summary,
            "reconstructed_content": "\n\n---\n\n".join(all_reconstructed[:10]) if all_reconstructed else None,
            "nodes": unique_nodes[:15],
            "edges": valid_edges[:20],
            "flashcards": all_flashcards[:10]
        }

    def analyze_text(self, text: str) -> Dict[str, Any]:
        """ML Analyzer using Gemini to extract Summary, Graph Nodes, and Flashcards."""
        try:
            if not self.client:
                return self._fallback_stub(text)

            chunks = self._chunk_text(text)
            logger.info(f"Analyzing document: {len(text)} chars → {len(chunks)} chunk(s)")

            if len(chunks) == 1:
                data = self._analyze_single_chunk(chunks[0])
                if not data:
                    return self._fallback_stub(text)
            else:
                chunk_results = []
                for i, chunk in enumerate(chunks):
                    logger.info(f"  Analyzing chunk {i+1}/{len(chunks)}...")
                    result = self._analyze_single_chunk(chunk, i, len(chunks))
                    chunk_results.append(result)
                
                data = self._merge_chunk_results(chunk_results, text)
                if not data:
                    return self._fallback_stub(text)

            nodes = [
                ConceptNode(
                    id=str(n.get("id", f"node_{uuid.uuid4().hex[:6]}")),
                    label=str(n.get("label", "Unknown")),
                    type="concept",
                    relevance=self._safe_float(n.get("relevance"), 1.0)
                ) for n in data.get("nodes", []) if isinstance(n, dict)
            ]
            
            edges = [
                SemanticEdge(
                    id=f"edge_{uuid.uuid4().hex[:6]}",
                    source=str(e.get("source", "")),
                    target=str(e.get("target", "")),
                    relationship=str(e.get("relationship", "related_to")),
                    weight=self._safe_float(e.get("weight"), 0.5)
                ) for e in data.get("edges", []) if isinstance(e, dict)
            ]
            
            now = datetime.now(timezone.utc).isoformat()
            flashcards = [
                Flashcard(
                    id=f"card_{uuid.uuid4().hex[:6]}",
                    front=str(f.get("front", "Question?")),
                    back=str(f.get("back", "Answer.")),
                    next_review=now
                ) for f in data.get("flashcards", []) if isinstance(f, dict)
            ]
            
            return {
                "summary": str(data.get("summary", "Summary could not be generated.")),
                "reconstructed_content": data.get("reconstructed_content"),
                "graph": KnowledgeGraphResponse(nodes=nodes, edges=edges),
                "flashcards": flashcards
            }
        except Exception as e:
            logger.error(f"FATAL ERROR in analyze_text: {e}", exc_info=True)
            return self._fallback_stub(text)

ml_service = MLService()

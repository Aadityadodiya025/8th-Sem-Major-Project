"""
AI Enhancer Service
-------------------
Uses Google Gemini (gemini-2.5-flash) to enhance note content with four actions:
  - improve  : fix grammar, clarity, structure
  - summarize: concise TL;DR
  - questions: quiz questions for study
  - explain  : simplify difficult concepts

Supports large documents via chunked processing for the 'summarize' action.
"""

import logging
from app.config import settings
from google import genai
from google.genai import types
from app.services.ai_utils import robust_gemini

logger = logging.getLogger(__name__)

# Action-specific system prompts
PROMPTS = {
    "improve": """You are an expert academic writing assistant. 
Rewrite the following notes to:
1. Correct all grammar and spelling errors
2. Improve clarity and readability
3. Structure paragraphs logically and fix broken line endings or formatting artifacts
4. Use clear, precise academic language
5. Preserve all original information — do NOT remove or invent facts

Return ONLY the improved text with no preamble or explanation.""",

    "summarize": """You are a world-class note summarizer.
Create a concise, structured summary of the following notes:
1. Start with a 2-3 sentence TL;DR overview.
2. List the key points as bullet points (starting with '-').
3. EACH bullet point MUST be on a NEW LINE with a BLANK LINE between points.
4. Note any important terms or definitions.
5. Ensure NOTHING important is missed — cover ALL sections of the input.

Return ONLY the formatted summary — no preamble.""",

    "questions": """You are an expert educator creating study materials.
Generate 5-8 high-quality quiz questions from the following notes:
1. Mix question types: factual, conceptual, and application
2. For each question, provide the answer on the next line prefixed with "A:"
3. Number each question Q1, Q2, etc.
4. Cover different sections of the material — don't cluster questions on one topic.

Return ONLY the numbered questions and answers — no preamble.""",

    "explain": """You are a skilled teacher who excels at simplifying complex topics.
Re-explain the following notes so that a smart 16-year-old with no prior knowledge can understand:
1. Replace jargon with plain English
2. Use relatable analogies where helpful
3. Keep the explanation engaging and clear
4. Cover ALL the key ideas — don't skip anything.

Return ONLY the simplified explanation — no preamble."""
}

# Chunk size for processing large inputs
CHUNK_SIZE = 20000


class AIEnhancerService:
    def __init__(self):
        self.client = None
        self._init_client()

    def _init_client(self):
        """Initialize Gemini client if API key is available."""
        api_key = settings.GEMINI_API_KEY
        if not api_key:
            logger.warning("GEMINI_API_KEY not set — AI enhancer will use stub mode.")
            return
        try:
            self.client = genai.Client(api_key=api_key)
            logger.info("Gemini AI client initialized successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize Gemini client: {e}")

    def _chunk_text(self, text: str) -> list:
        """Split text into manageable chunks at natural boundaries."""
        if len(text) <= CHUNK_SIZE:
            return [text]
        
        chunks = []
        start = 0
        while start < len(text):
            end = min(start + CHUNK_SIZE, len(text))
            if end < len(text):
                # Try to break at a paragraph
                para_break = text.rfind('\n\n', start + CHUNK_SIZE // 2, end)
                if para_break > start:
                    end = para_break
                else:
                    sentence_break = text.rfind('. ', start + CHUNK_SIZE // 2, end)
                    if sentence_break > start:
                        end = sentence_break + 1
            chunks.append(text[start:end].strip())
            start = end
        
        return [c for c in chunks if c]

    async def enhance(self, content: str, action: str) -> dict:
        """
        Enhance note content using the specified action.
        For large documents, uses chunked processing to ensure complete coverage.
        Returns: {original, enhanced, action}
        """
        if action not in PROMPTS:
            raise ValueError(f"Unknown action '{action}'. Valid: {list(PROMPTS.keys())}")

        if not content.strip():
            return {"original": content, "enhanced": "", "action": action}

        if self.client is None:
            return {
                "original": content,
                "enhanced": self._stub_response(content, action),
                "action": action,
                "is_stub": True
            }

        try:
            chunks = self._chunk_text(content)
            
            if len(chunks) == 1:
                enhanced_text = await self._process_single(content, action)
            else:
                logger.info(f"AI Enhancer: Processing {len(chunks)} chunks for '{action}'")
                chunk_results = []
                for i, chunk in enumerate(chunks):
                    logger.info(f"  Processing chunk {i+1}/{len(chunks)}...")
                    result = await self._process_single(chunk, action)
                    chunk_results.append(result)
                
                if action == "summarize":
                    enhanced_text = await self._merge_summaries(chunk_results)
                elif action == "questions":
                    enhanced_text = self._merge_questions(chunk_results)
                else:
                    enhanced_text = "\n\n---\n\n".join(chunk_results)

            return {
                "original": content,
                "enhanced": enhanced_text,
                "action": action,
                "is_stub": False
            }
        except Exception as e:
            logger.error(f"Gemini API error during '{action}': {e}")
            return {
                "original": content,
                "enhanced": f"[AI enhancement failed: {str(e)}]\n\n{content}",
                "action": action,
                "is_stub": True
            }

    async def _process_single(self, content: str, action: str) -> str:
        """Process a single chunk with robust Gemini caller."""
        system_prompt = PROMPTS[action]
        full_prompt = f"{system_prompt}\n\n---\nNOTES:\n{content}\n---"
        
        response = await robust_gemini.generate_content(
            client=self.client,
            contents=full_prompt,
            config=types.GenerateContentConfig(
                temperature=0.7,
                top_p=0.9,
                max_output_tokens=8192,
            )
        )
        return response.text.strip()

    async def _merge_summaries(self, summaries: list) -> str:
        """Merge summaries with robust failover."""
        combined = "\n\n".join(f"--- Section {i+1} Summary ---\n{s}" for i, s in enumerate(summaries))
        
        merge_prompt = f"""You are given summaries of different sections of one large document.
Create ONE unified, comprehensive summary that:
1. Starts with a 2-3 sentence TL;DR overview of the ENTIRE document.
2. Lists ALL key points as bullet points (starting with '-').
3. EACH bullet point MUST be on a NEW LINE.
4. Notes any important terms, definitions, or formulas.
5. Covers EVERY section — nothing should be missed.

Section summaries:
{combined}

Return ONLY the unified summary — no preamble."""

        try:
            response = await robust_gemini.generate_content(
                client=self.client,
                contents=merge_prompt,
                config=types.GenerateContentConfig(
                    temperature=0.5,
                    max_output_tokens=8192,
                )
            )
            return response.text.strip()
        except Exception as e:
            logger.warning(f"Merge summary failed, returning concatenated results: {e}")
            return combined

    def _merge_questions(self, question_sets: list) -> str:
        """Merge and re-number questions."""
        all_lines = []
        q_num = 1
        for qs in question_sets:
            for line in qs.split('\n'):
                stripped = line.strip()
                if stripped.startswith('Q') and ':' in stripped[:5]:
                    question_text = stripped.split(':', 1)[1].strip() if ':' in stripped else stripped
                    all_lines.append(f"Q{q_num}: {question_text}")
                    q_num += 1
                elif stripped:
                    all_lines.append(stripped)
        return '\n'.join(all_lines)

    def _stub_response(self, content: str, action: str) -> str:
        """Stub responses when no API key is configured."""
        stubs = {
            "improve":   f"[STUB] Your notes look good! Add your Gemini API key for real improvements.\n\n{content}",
            "summarize": f"[STUB] Summary requires a Gemini API key.\n\nKey topics: {', '.join(content.split()[:10])}...",
            "questions": f"[STUB] Q1: What is the main topic of these notes?\nA: Please add a Gemini API key for real questions.",
            "explain":   f"[STUB] Explanation requires a Gemini API key.\n\nOriginal: {content[:200]}..."
        }
        return stubs.get(action, content)


# Singleton instance
ai_enhancer_service = AIEnhancerService()

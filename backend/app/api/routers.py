from fastapi import APIRouter, HTTPException, status, UploadFile, File
from app.schemas.notes import (
    NoteCreate, NoteAnalysisResponse, 
    AIEnhanceRequest, AIEnhanceResponse, ParsedDocResult
)
from app.services.ml_service import ml_service
from app.services.parser_service import parser_service
from app.services.rag_service import rag_service
from app.services.ai_enhancer_service import ai_enhancer_service
from app.core.database import get_database
from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
from typing import List
import uuid
import asyncio
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# ───────────────────────────────────────────
# In-memory note cache (used when MongoDB is down)
# ───────────────────────────────────────────
_in_memory_notes: List[dict] = []


class VaultQuery(BaseModel):
    note_id: str
    question: str

# ───────────────────────────────────────────
# Helper: Get DB safely (returns None if down)
# ───────────────────────────────────────────
def _get_db_safe():
    """Return the database handle, or None if MongoDB is unavailable."""
    try:
        return get_database()
    except Exception:
        return None


# ───────────────────────────────────────────
# Helper: Run sync ML analysis in a thread pool
# so it doesn't block the async event loop
# ───────────────────────────────────────────
async def _run_analysis(text: str):
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, ml_service.analyze_text, text)


@router.post("/note/analyze", response_model=NoteAnalysisResponse)
async def analyze_note(note_in: NoteCreate):
    """
    Receive raw text, process it through the ML service, and return a knowledge graph.
    Saves to MongoDB if available.
    """
    if not note_in.content.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Content cannot be empty."
        )
    
    # Run the ML Analysis (in thread pool to avoid blocking)
    analysis = await _run_analysis(note_in.content)
    
    note_id = f"note_{uuid.uuid4().hex[:8]}"
    
    result = NoteAnalysisResponse(
        note_id=note_id,
        title=note_in.title or "Untitled Note",
        summary=analysis["summary"],
        graph=analysis["graph"],
        flashcards=analysis["flashcards"],
        reconstructed_content=analysis.get("reconstructed_content")
    )
    
    # Try to save to MongoDB — but don't fail the request if DB is down
    db = _get_db_safe()
    if db is not None:
        try:
            db_record = result.dict()
            db_record["content"] = note_in.content
            await db.notes.insert_one(db_record)
        except Exception as e:
            logger.warning(f"DB save failed (analysis still returned): {e}")
    else:
        logger.warning("MongoDB unavailable — analysis returned without saving.")
    
    # Always cache in memory for graph/notes endpoints
    _in_memory_notes.append(result.dict())
    
    # Always index to RAG vault (uses local FAISS, works without DB)
    try:
        await rag_service.index_content(note_in.content, note_id)
    except Exception as e:
        logger.warning(f"RAG indexing failed (analysis still returned): {e}")
    
    return result

@router.post("/note/upload")
async def upload_note_file(file: UploadFile = File(...)):
    """
    Upload ANY file. Extracts text using the best available parser,
    analyzes with AI, and returns parsed text + analysis.
    50MB size limit and 10MB DB truncation for safety.
    """
    # Step 0: Check file size (Read head to check size without loading everything)
    MAX_SIZE = 50 * 1024 * 1024 # 50MB
    filename = file.filename or "uploaded_file"
    
    # We read in chunks to check size without loading 200MB into RAM at once
    size = 0
    content_chunks = []
    try:
        while True:
            chunk = await file.read(1024 * 1024) # 1MB chunk
            if not chunk:
                break
            size += len(chunk)
            if size > MAX_SIZE:
                # Consume the rest of the stream to avoid a 500 signal/pipe reset
                while await file.read(1024 * 1024): pass
                raise HTTPException(
                    status_code=status.HTTP_413_PAYLOAD_TOO_LARGE,
                    detail=f"File '{filename}' exceeds the 50MB size limit."
                )
            content_chunks.append(chunk)
    finally:
        await file.close()
    
    content_bytes = b"".join(content_chunks)
    
    # Step 1: Try the specialized parser first
    try:
        parsed_result = await parser_service.parse_file(filename, content_bytes)
    except Exception as e:
        logger.error(f"Parser crashed for '{filename}': {e}")
        parsed_result = None
    
    # Step 2: Fallback for unsupported or empty parsing
    if not parsed_result or not parsed_result.get("text"):
        logger.info(f"Fallback text extraction for '{filename}'...")
        try:
            raw_text = content_bytes.decode("utf-8", errors="replace").replace("\x00", "").strip()
            if len(raw_text) > 10:
                parsed_result = {
                    "text": raw_text,
                    "filename": filename,
                    "language": "en",
                    "word_count": len(raw_text.split()),
                    "section_count": 1,
                    "sections": [{"index": 0, "text": raw_text[:2000]}],
                    "is_ocr": False,
                }
            else:
                raise HTTPException(status_code=400, detail="Document contains no readable text.")
        except Exception:
            raise HTTPException(status_code=400, detail="Binary file format not supported.")
        
    text = parsed_result["text"]
    
    # Step 3: Run ML analysis (with its own robustness)
    # This call now includes sampling for large text and error fallbacks
    try:
        analysis = await _run_analysis(text)
    except Exception as e:
        logger.error(f"Analysis failed for '{filename}': {e}")
        analysis = ml_service._fallback_stub(text)
        
    note_id = f"note_{uuid.uuid4().hex[:8]}"
    
    # Step 4: Construct response Safely
    try:
        result = NoteAnalysisResponse(
            note_id=note_id,
            title=filename,
            summary=str(analysis.get("summary", "Analysis summary unavailable.")),
            graph=analysis.get("graph"),
            flashcards=analysis.get("flashcards", []),
            reconstructed_content=analysis.get("reconstructed_content")
        )
    except Exception as e:
        logger.error(f"Response mapping failed: {e}")
        # Final emergency fallback if even NoteAnalysisResponse fails instantiation
        fallback_data = ml_service._fallback_stub(text)
        result = NoteAnalysisResponse(
            note_id=note_id,
            title=filename,
            summary=fallback_data["summary"],
            graph=fallback_data["graph"],
            flashcards=fallback_data["flashcards"],
            reconstructed_content=None
        )
    
    # Step 5: Truncate for storage
    safe_content = text if len(text) < 10000000 else text[:10000000] + "\n\n[CONTENT TRUNCATED FOR DATABASE STORAGE]"

    # Step 6: Try to save to MongoDB — gracefully skip if down
    db = _get_db_safe()
    if db is not None:
        try:
            db_record = result.dict()
            db_record["content"] = safe_content
            db_record["metadata"] = parsed_result
            await db.notes.insert_one(db_record)
        except Exception as e:
            logger.warning(f"DB save failed: {e}")
    else:
        logger.warning("MongoDB unavailable.")
    
    # Step 7: Always index to RAG vault (uses local FAISS, works without DB)
    try:
        await rag_service.index_content(safe_content, note_id)
    except Exception as e:
        logger.warning(f"RAG indexing failed: {e}")
    
    # Always cache in memory for graph/notes endpoints
    _in_memory_notes.append(result.dict())
    
    # Return response even if DB is down
    response_data = result.dict()
    response_data["content"] = text
    response_data["parsed_metadata"] = parsed_result
    return response_data

# ---------------------------------------------------------
# AI Enhancer Endpoints
# ---------------------------------------------------------

@router.post("/note/enhance", response_model=AIEnhanceResponse)
async def enhance_note(req: AIEnhanceRequest):
    return await ai_enhancer_service.enhance(req.content, "improve")

@router.post("/note/summarize", response_model=AIEnhanceResponse)
async def summarize_note(req: AIEnhanceRequest):
    return await ai_enhancer_service.enhance(req.content, "summarize")

@router.post("/note/questions", response_model=AIEnhanceResponse)
async def questions_note(req: AIEnhanceRequest):
    return await ai_enhancer_service.enhance(req.content, "questions")

@router.post("/note/explain", response_model=AIEnhanceResponse)
async def explain_note(req: AIEnhanceRequest):
    return await ai_enhancer_service.enhance(req.content, "explain")


@router.post("/vault/query")
async def query_note_vault(query: VaultQuery):
    """
    Query the indexed content of a note (RAG) and synthesize a native answer.
    Works with both MongoDB and in-memory note cache.
    """
    # Check if the note exists (DB or in-memory)
    note = None
    db = _get_db_safe()
    if db is not None:
        try:
            note = await db.notes.find_one({"note_id": query.note_id})
        except Exception:
            pass
    
    if not note:
        # Check in-memory cache
        note = next((n for n in _in_memory_notes if n.get("note_id") == query.note_id), None)
    
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found. Please analyze a document first."
        )
        
    relevant_snippets = await rag_service.query_vault(query.question, source_id=query.note_id)
    
    if not relevant_snippets:
        return {"answer": "I couldn't find any relevant snippets in this document to answer your question."}
        
    # Synthesize with Gemini (modern google-genai SDK)
    from app.config import settings
    from google import genai
    from google.genai import types
    
    context_str = "\n".join([f"- {s}" for s in relevant_snippets])
    
    from app.services.ai_utils import robust_gemini
    
    prompt = f"""
    You are the Neural Vault Assistant. 
    Answer the following question explicitly using ONLY the raw contexts provided below.
    
    FORMATTING RULE:
    If you provide a summary or a list of points:
    1. Use clear bullet points (starting with '-').
    2. EACH bullet point MUST be on a completely NEW LINE.
    3. Add a BLANK LINE between every single bullet point.
    4. Focus on extracting every important technical detail.
    
    CONTEXT:
    {context_str}
    
    QUESTION:
    {query.question}
    """
    
    try:
        # Use robust caller for synthesis
        response = await robust_gemini.generate_content(
            client=genai.Client(api_key=settings.GEMINI_API_KEY),
            contents=prompt,
            config=types.GenerateContentConfig(
                max_output_tokens=4096
            )
        )
        answer = response.text
    except Exception as e:
        logger.error(f"Vault Synthesis Failed: {e}")
        answer = f"(AI Synthesizer Offline: {str(e)}) Top matching snippet: {relevant_snippets[0]}"
    
    return {
        "answer": answer,
        "context": relevant_snippets
    }

@router.get("/notes")
async def get_all_notes():
    """
    Return all analyzed notes from MongoDB, falling back to in-memory cache.
    """
    db = _get_db_safe()
    if db is not None:
        try:
            cursor = db.notes.find({}, {"_id": 0})
            notes = await cursor.to_list(length=100)
            if notes:
                return notes
        except Exception as e:
            logger.warning(f"Failed to fetch notes from DB: {e}")
    # Fallback to in-memory cache
    return _in_memory_notes

@router.get("/graph/full")
async def get_global_graph():
    """
    Aggregate all nodes and links from all notes into a single global knowledge graph.
    Deduplicates nodes based on their label.
    Uses DB if available, otherwise falls back to in-memory cache.
    """
    notes = []
    db = _get_db_safe()
    if db is not None:
        try:
            cursor = db.notes.find({}, {"_id": 0})
            notes = await cursor.to_list(length=100)
        except Exception as e:
            logger.warning(f"Failed to fetch notes for graph: {e}")
    
    # Merge DB notes with in-memory cache (deduplicate by note_id)
    seen_note_ids = {n.get("note_id") for n in notes}
    for mem_note in _in_memory_notes:
        if mem_note.get("note_id") not in seen_note_ids:
            notes.append(mem_note)
            seen_note_ids.add(mem_note.get("note_id"))
    
    if not notes:
        return {"nodes": [], "links": []}
    
    global_nodes = []
    global_links = []
    seen_labels = {}  # label -> id mapping
    
    for note in notes:
        graph = note.get("graph", {"nodes": [], "links": []})
        
        for node in graph.get("nodes", []):
            label = node.get("label", "").lower()
            if not label:
                continue
            if label not in seen_labels:
                new_id = node["id"]
                seen_labels[label] = new_id
                global_nodes.append({
                    "id": new_id,
                    "label": node["label"],
                    "note_id": note.get("note_id", ""),
                    "val": 1
                })
            else:
                for gn in global_nodes:
                    if gn["id"] == seen_labels[label]:
                        gn["val"] = gn.get("val", 1) + 1
                        break
            
        for link in graph.get("links", []):
            global_links.append(link)
            
    return {
        "nodes": global_nodes,
        "links": global_links
    }

class ReviewScore(BaseModel):
    card_id: str
    note_id: str
    score: int # 0-5

@router.get("/flashcards/due")
async def get_due_flashcards():
    """
    Fetch all flashcards across all notes that are due for review.
    """
    db = _get_db_safe()
    if db is None:
        return []
    
    now = datetime.now(timezone.utc).isoformat()
    
    pipeline = [
        {"$unwind": "$flashcards"},
        {"$match": {"flashcards.next_review": {"$lte": now}}},
        {"$project": {
            "note_id": 1,
            "title": 1,
            "card": "$flashcards"
        }}
    ]
    cursor = db.notes.aggregate(pipeline)
    results = await cursor.to_list(length=100)
    
    due_cards = []
    for item in results:
        card = item["card"]
        due_cards.append({
            "id": card["id"],
            "note_id": item["note_id"],
            "note_title": item["title"],
            "front": card["front"],
            "back": card["back"],
            "interval": card.get("interval", 1),
            "repetition": card.get("repetition", 0),
            "efactor": card.get("efactor", 2.5)
        })
        
    return due_cards

@router.post("/flashcards/review")
async def review_flashcard(review: ReviewScore):
    """
    Update a flashcard's SRS metadata using the SM-2 algorithm.
    """
    db = _get_db_safe()
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    
    note = await db.notes.find_one({"note_id": review.note_id})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    cards = note.get("flashcards", [])
    card_idx = -1
    for i, c in enumerate(cards):
        if c["id"] == review.card_id:
            card_idx = i
            break
            
    if card_idx == -1:
        raise HTTPException(status_code=404, detail="Flashcard not found")
        
    card = cards[card_idx]
    
    # SM-2 Algorithm logic
    interval = card.get("interval", 1)
    repetition = card.get("repetition", 0)
    efactor = card.get("efactor", 2.5)
    q = review.score
    
    if q >= 3:
        if repetition == 0:
            interval = 1
        elif repetition == 1:
            interval = 6
        else:
            interval = round(interval * efactor)
        repetition += 1
    else:
        repetition = 0
        interval = 1
        
    efactor = efactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    if efactor < 1.3:
        efactor = 1.3
        
    now = datetime.now(timezone.utc)
    next_review = (now + timedelta(days=interval)).isoformat()
    
    update_field = f"flashcards.{card_idx}"
    await db.notes.update_one(
        {"note_id": review.note_id},
        {"$set": {
            f"{update_field}.interval": interval,
            f"{update_field}.repetition": repetition,
            f"{update_field}.efactor": efactor,
            f"{update_field}.next_review": next_review
        }}
    )
    
    return {
        "status": "success",
        "next_review": next_review,
        "interval": interval
    }

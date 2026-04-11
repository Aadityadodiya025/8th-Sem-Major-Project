from typing import List, Optional, Dict, Any
from pydantic import BaseModel


# ──────────────────────────────────────────────
# Input Models
# ──────────────────────────────────────────────

class NoteCreate(BaseModel):
    title: Optional[str] = "Untitled Note"
    content: str


class AIEnhanceRequest(BaseModel):
    """Request body for the AI enhancement endpoints."""
    content: str
    action: str  # "improve" | "summarize" | "questions" | "explain"


# ──────────────────────────────────────────────
# Knowledge Graph Models
# ──────────────────────────────────────────────

class ConceptNode(BaseModel):
    id: str
    label: str
    type: str = "concept"
    relevance: float = 1.0


class SemanticEdge(BaseModel):
    id: str
    source: str
    target: str
    relationship: str = "related_to"
    weight: float = 1.0


class KnowledgeGraphResponse(BaseModel):
    nodes: List[ConceptNode]
    edges: List[SemanticEdge]


# ──────────────────────────────────────────────
# Flashcard Models
# ──────────────────────────────────────────────

class Flashcard(BaseModel):
    id: str
    front: str
    back: str
    interval: int = 1
    repetition: int = 0
    efactor: float = 2.5
    next_review: str  # ISO format


# ──────────────────────────────────────────────
# Response Models
# ──────────────────────────────────────────────

class NoteAnalysisResponse(BaseModel):
    """Returned after analyzing a text note or uploaded document."""
    note_id: str
    title: str
    summary: str
    graph: KnowledgeGraphResponse
    flashcards: List[Flashcard]
    reconstructed_content: Optional[str] = None


class AIEnhanceResponse(BaseModel):
    """Returned after an AI enhancement action."""
    original: str
    enhanced: str
    action: str
    is_stub: bool = False


class ParsedSection(BaseModel):
    index: int
    text: str


class ParsedDocResult(BaseModel):
    """Returned from the document parser — structured extraction result."""
    text: str
    filename: str
    language: str = "en"
    word_count: int = 0
    section_count: int = 0
    sections: List[ParsedSection] = []
    is_ocr: bool = False

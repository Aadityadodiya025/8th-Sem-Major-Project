"""
Parser Service (Adapter for Universal OCR System)
-------------------------------------------------
Replaces the old legacy PyMuPDF/Gemini OCR code with the new OCR pipeline.
Adapts the new OCRSystem to match the legacy `parse_file` interface.
"""

import os
import tempfile
import logging
import asyncio
from typing import Optional

from app.services.universal_parser import universal_parser

logger = logging.getLogger(__name__)

def _detect_language(text: str) -> str:
    try:
        from langdetect import detect
        return detect(text[:500])
    except Exception:
        return "en"

def _build_legacy_result(text: str, filename: str, engine: str, confidence: float) -> dict:
    raw_sections = [s.strip() for s in text.split("\n\n") if s.strip()]
    sections = [{"index": i, "text": s} for i, s in enumerate(raw_sections)]
    language = _detect_language(text)
    word_count = len(text.split())
    return {
        "text": text,
        "filename": filename,
        "language": language,
        "word_count": word_count,
        "section_count": len(sections),
        "sections": sections[:20],
        "is_ocr": engine in ("tesseract", "easyocr"),
        "ocr_engine": engine
    }

class ParserService:
    def _sync_parse(self, temp_path: str, filename: str) -> Optional[dict]:
        """Synchronous parsing via UniversalParser."""
        text, confidence, engine = universal_parser.parse(temp_path)
        
        if not text and engine == "error":
            logger.error(f"UniversalParser failed for {filename}")
            return None

        return _build_legacy_result(text, filename, engine, confidence)

    async def parse_file(self, filename: str, content: bytes) -> Optional[dict]:
        if not content:
            return None

        extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
        fd, temp_path = tempfile.mkstemp(suffix=f".{extension}")
        try:
            with os.fdopen(fd, 'wb') as f:
                f.write(content)

            # Run parser in thread pool
            loop = asyncio.get_event_loop()
            return await loop.run_in_executor(None, self._sync_parse, temp_path, filename)
        finally:
            try:
                os.unlink(temp_path)
            except Exception as e:
                logger.warning(f"Failed to cleanup temp file {temp_path}: {e}")

parser_service = ParserService()

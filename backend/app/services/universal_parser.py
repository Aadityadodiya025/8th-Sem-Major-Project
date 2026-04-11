import os
import logging
from typing import Optional, Tuple
from pathlib import Path

# Heavy imports in local scope for lazy loading
logger = logging.getLogger(__name__)

class UniversalParser:
    """
    A unified, streamlined parser for any document type.
    Handles PDF, DOCX, PPTX, Images, and Text/Code files.
    """

    def parse(self, filepath: str) -> Tuple[str, float, str]:
        """
        Main entry point. Detects type and routes to the correct simple handler.
        Returns: (extracted_text, confidence_score, engine_used)
        """
        ext = Path(filepath).suffix.lower()
        
        try:
            if ext == ".pdf":
                return self._parse_pdf(filepath)
            elif ext in (".docx", ".doc"):
                return self._parse_docx(filepath)
            elif ext in (".pptx", ".ppt"):
                return self._parse_pptx(filepath)
            elif ext in (".png", ".jpg", ".jpeg", ".bmp", ".tiff"):
                return self._parse_image(filepath)
            else:
                # Text, CSV, Python, Javascript, etc.
                return self._parse_text(filepath)
        except Exception as e:
            logger.error(f"UniversalParser failed for {filepath}: {e}")
            return "", 0.0, "error"

    def _parse_pdf(self, filepath: str) -> Tuple[str, float, str]:
        import pdfplumber
        text_parts = []
        try:
            with pdfplumber.open(filepath) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text_parts.append(page_text)
            
            # If no text extracted, try a quick OCR pass on the first page
            if not text_parts:
                logger.info("PDF appears to be scanned, attempting quick OCR fallback...")
                return self._parse_image(filepath)
                
            return "\n\n".join(text_parts), 99.0, "pdfplumber"
        except Exception as e:
            logger.warning(f"pdfplumber failed: {e}")
            return self._parse_image(filepath) # Desperation fallback

    def _parse_docx(self, filepath: str) -> Tuple[str, float, str]:
        from docx import Document
        try:
            doc = Document(filepath)
            text = "\n".join([p.text for p in doc.paragraphs])
            return text, 99.0, "python-docx"
        except Exception as e:
            logger.error(f"DOCX parse failed: {e}")
            return "", 0.0, "error"

    def _parse_pptx(self, filepath: str) -> Tuple[str, float, str]:
        from pptx import Presentation
        try:
            prs = Presentation(filepath)
            text_parts = []
            for slide in prs.slides:
                for shape in slide.shapes:
                    if hasattr(shape, "text"):
                        text_parts.append(shape.text)
            return "\n".join(text_parts), 99.0, "python-pptx"
        except Exception as e:
            logger.error(f"PPTX parse failed: {e}")
            return "", 0.0, "error"

    def _parse_image(self, filepath: str) -> Tuple[str, float, str]:
        """Simple Image OCR pass."""
        # Try Tesseract first as it's typically faster/lighter
        try:
            import pytesseract
            from PIL import Image
            text = pytesseract.image_to_string(Image.open(filepath))
            if text.strip():
                return text.strip(), 85.0, "tesseract"
        except Exception:
            pass

        # Fallback to EasyOCR
        try:
            import easyocr
            import numpy as np
            reader = easyocr.Reader(['en'], gpu=False)
            results = reader.readtext(filepath, detail=0)
            text = " ".join(results)
            return text.strip(), 80.0, "easyocr"
        except Exception as e:
            logger.error(f"OCR fallback failed: {e}")
            return "", 0.0, "none"

    def _parse_text(self, filepath: str) -> Tuple[str, float, str]:
        try:
            with open(filepath, "r", encoding="utf-8", errors="replace") as f:
                text = f.read()
            return text, 100.0, "text-reader"
        except Exception as e:
            logger.error(f"Text read failed: {e}")
            return "", 0.0, "error"

universal_parser = UniversalParser()

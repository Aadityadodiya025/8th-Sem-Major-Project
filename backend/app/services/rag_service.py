import faiss
import numpy as np
import os
import json
import asyncio
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any, Optional
from app.core.database import get_database
import logging

logger = logging.getLogger(__name__)

class RAGService:
    def __init__(self):
        # Using a small, fast model suitable for local RAG
        self.encoder = SentenceTransformer('all-MiniLM-L6-v2')
        self.dimension = 384  # Dimension for all-MiniLM-L6-v2
        self.index_path = "vault.index"
        
        # Initialize or load FAISS index
        if os.path.exists(self.index_path):
            logger.info("Loading existing FAISS index...")
            self.index = faiss.read_index(self.index_path)
        else:
            logger.info("Creating new FAISS index...")
            self.index = faiss.IndexFlatL2(self.dimension)
            
        # Central chunk storage (will be synced with MongoDB)
        self.vault: List[Dict[str, Any]] = []

    def _get_db_safe(self):
        """Return DB handle or None (never throws)."""
        try:
            return get_database()
        except Exception:
            return None

    async def initialize_vault(self):
        """
        Load vault metadata from MongoDB to match the FAISS index.
        """
        db = self._get_db_safe()
        if db is not None:
            try:
                cursor = db.vault.find({}, {"_id": 0})
                self.vault = await cursor.to_list(length=None)
                logger.info(f"RAG Vault initialized with {len(self.vault)} chunks.")
            except Exception as e:
                logger.warning(f"Failed to load vault from DB: {e}")
        else:
            logger.info("DB unavailable — vault will use in-memory storage only.")

    def chunk_text(self, text: str, chunk_size: int = 500, overlap: int = 100) -> List[str]:
        """
        Split long text into manageable chunks for semantic indexing.
        """
        chunks = []
        for i in range(0, len(text), chunk_size - overlap):
            chunks.append(text[i:i + chunk_size])
        return chunks

    async def index_content(self, content: str, source_id: str):
        """
        Chunk content, embed it, and add to the FAISS index.
        Saves index and metadata to disk/DB.
        """
        try:
            chunks = self.chunk_text(content)
            if not chunks:
                return

            # Batch-encode in groups of 100 to avoid memory spikes on large docs
            BATCH_SIZE = 100
            loop = asyncio.get_event_loop()
            all_embeddings = []
            for batch_start in range(0, len(chunks), BATCH_SIZE):
                batch = chunks[batch_start:batch_start + BATCH_SIZE]
                batch_emb = await loop.run_in_executor(None, self.encoder.encode, batch)
                all_embeddings.append(np.array(batch_emb).astype('float32'))

            embeddings = np.vstack(all_embeddings)

            # Add to FAISS index
            self.index.add(embeddings)

            # Persist FAISS index file
            try:
                faiss.write_index(self.index, self.index_path)
            except Exception as e:
                logger.warning(f"Failed to persist FAISS index to disk: {e}")

            # Store metadata for retrieval in MongoDB and memory
            new_chunks = []
            for chunk in chunks:
                meta = {
                    "source_id": source_id,
                    "text": chunk,
                }
                new_chunks.append(meta)
                self.vault.append(meta)

            db = self._get_db_safe()
            if db is not None:
                try:
                    await db.vault.insert_many(new_chunks)
                except Exception as e:
                    logger.warning(f"Failed to save vault chunks to MongoDB: {e}")

            logger.info(f"Indexed {len(chunks)} chunks for source {source_id}")
        except Exception as e:
            logger.error(f"index_content failed for {source_id}: {e}", exc_info=True)

    async def query_vault(self, question: str, source_id: Optional[str] = None, top_k: int = 3) -> List[str]:
        """
        Search the vault for the most relevant snippets to answer a question.
        Filters by source_id if provided.
        """
        if self.index.ntotal == 0 and not self.vault:
            return []
            
        # Lazy initialization of vault metadata if empty but index has items
        if not self.vault and self.index.ntotal > 0:
            try:
                await self.initialize_vault()
            except Exception:
                pass
            
        # Encode the question (run in executor to prevent blocking)
        loop = asyncio.get_event_loop()
        query_vector = await loop.run_in_executor(None, lambda: self.encoder.encode([question])[0])
        
        if source_id:
            # Sandbox the search to ONLY this specific document's chunks
            filtered_chunks = [chunk for chunk in self.vault if chunk.get("source_id") == source_id]
            if not filtered_chunks:
                return []
                
            text_chunks = [c["text"] for c in filtered_chunks]
            # Embed only the filtered chunks
            chunk_vectors = await loop.run_in_executor(None, self.encoder.encode, text_chunks)
            
            # Compute L2 distances
            diff = chunk_vectors - query_vector
            distances = np.linalg.norm(diff, axis=1)
            
            best_indices = np.argsort(distances)[:top_k]
            return [text_chunks[idx] for idx in best_indices]
            
        # Global Search
        distances, indices = self.index.search(np.array([query_vector]).astype('float32'), top_k)
        
        results = []
        for idx in indices[0]:
            if idx < len(self.vault):
                results.append(self.vault[idx]["text"])
        
        return results

# Singleton instance
rag_service = RAGService()

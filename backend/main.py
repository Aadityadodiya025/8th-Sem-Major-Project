from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routers import router as api_router
from app.api.auth import router as auth_router
from app.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection

from app.services.rag_service import rag_service
import logging

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await connect_to_mongo()
    except Exception as e:
        logger.warning(f"MongoDB connection failed: {e}")
        
    try:
        await rag_service.initialize_vault()
    except Exception as e:
        logger.warning(f"RAG Vault init skipped (DB may be unavailable): {e}")
    yield
    try:
        await close_mongo_connection()
    except Exception:
        pass


app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

# Configure CORS — allow all localhost variants so Next.js dev server
# (which may run on 3000, 3001, 3002…) is never blocked.
origins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3002",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Authentication"])

@app.get("/health")
async def health_check():
    return {"status": "ok", "project": settings.PROJECT_NAME}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

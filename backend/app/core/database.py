from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
import logging
import certifi

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db = Database()

async def connect_to_mongo():
    logger.info("Connecting to MongoDB...")
    # Mask password for safety in logs
    safe_url = settings.MONGODB_URL
    if "@" in safe_url:
        safe_url = safe_url.split("//")[0] + "//***:***@" + safe_url.split("@")[1]
    logger.info(f"Using MongoDB URL: {safe_url}")

    # On Windows, SSL certificate verification often fails with Atlas. 
    # We use tlsAllowInvalidCertificates=True to bypass this if needed, 
    # and certifi for a reliable CA bundle.
    db.client = AsyncIOMotorClient(
        settings.MONGODB_URL,
        tlsCAFile=certifi.where(),
        tlsAllowInvalidCertificates=True,
        serverSelectionTimeoutMS=5000
    )
    try:
        # The client itself is lazy-init, command forces a real connection
        await db.client.admin.command('ping')
        db.db = db.client[settings.DATABASE_NAME]
        logger.info(f"Successfully Connected to MongoDB: {settings.DATABASE_NAME}")
    except Exception as e:
        logger.error(f"Could not connect to MongoDB: {e}")
        # Return a clear error instead of swallowing it silently, 
        # so we don't get NoneType errors later.
        raise e


async def close_mongo_connection():
    logger.info("Closing MongoDB connection...")
    if db.client:
        db.client.close()
    logger.info("MongoDB connection closed.")

from fastapi import HTTPException, status

def get_database():
    if db.db is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection is unavailable."
        )
    return db.db

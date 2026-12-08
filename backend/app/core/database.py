import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_manager = Database()

async def connect_to_mongo():
    logger.info("Connecting to MongoDB Atlas / Local Instance...")
    try:
        db_manager.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000
        )
        db_manager.db = db_manager.client[settings.MONGODB_DB_NAME]
        
        # Ensure indexes on key collections
        await db_manager.db["users"].create_index("email", unique=True)
        await db_manager.db["assessments"].create_index([("user_id", 1), ("completed_at", -1)])
        await db_manager.db["severity_reports"].create_index([("user_id", 1), ("generated_at", -1)])
        await db_manager.db["chat_sessions"].create_index([("user_id", 1)])
        
        logger.info(f"Connected to MongoDB database: {settings.MONGODB_DB_NAME}")
    except Exception as e:
        logger.warning(f"MongoDB connection deferred or failed: {str(e)}. Application running in fallback mode.")
        if db_manager.client:
            db_manager.client.close()
        db_manager.client = None
        db_manager.db = None

async def close_mongo_connection():
    logger.info("Closing MongoDB connection...")
    if db_manager.client:
        db_manager.client.close()
        logger.info("MongoDB connection closed.")

def get_database():
    return db_manager.db

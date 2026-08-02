from typing import Optional, Dict, Any
from datetime import datetime
from bson import ObjectId
from app.core.database import get_database

class UserRepository:
    def __init__(self):
        self.collection_name = "users"

    @property
    def collection(self):
        db = get_database()
        if db is not None:
            return db[self.collection_name]
        return None

    async def get_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        if self.collection is None:
            return None
        return await self.collection.find_one({"email": email.lower()})

    async def get_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        if self.collection is None:
            return None
        try:
            return await self.collection.find_one({"_id": ObjectId(user_id)})
        except Exception:
            return None

    async def create(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        if self.collection is None:
            raise Exception("Database connection unavailable")
        
        user_doc = {
            "name": user_data["name"],
            "email": user_data["email"].lower(),
            "hashed_password": user_data["hashed_password"],
            "role": user_data.get("role", "user"),
            "emergency_contact": user_data.get("emergency_contact"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = await self.collection.insert_one(user_doc)
        user_doc["_id"] = str(result.inserted_id)
        return user_doc

    async def update_emergency_contact(self, user_id: str, contact_data: Dict[str, Any]) -> bool:
        if self.collection is None:
            return False
        result = await self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"emergency_contact": contact_data, "updated_at": datetime.utcnow()}}
        )
        return result.modified_count > 0

user_repo = UserRepository()

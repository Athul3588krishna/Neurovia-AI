from typing import Optional, Dict, Any
from datetime import datetime
from bson import ObjectId
from app.core.database import get_database

class UserRepository:
    def __init__(self):
        self.collection_name = "users"
        self._memory_users: Dict[str, Dict[str, Any]] = {}

    @property
    def collection(self):
        db = get_database()
        if db is not None:
            return db[self.collection_name]
        return None

    async def get_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        email_lower = email.lower()
        if self.collection is None:
            for user in self._memory_users.values():
                if user["email"] == email_lower:
                    return user
            return None
        return await self.collection.find_one({"email": email_lower})

    async def get_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        if self.collection is None:
            return self._memory_users.get(user_id)
        try:
            return await self.collection.find_one({"_id": ObjectId(user_id)})
        except Exception:
            return None

    async def create(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        user_doc = {
            "name": user_data["name"],
            "email": user_data["email"].lower(),
            "hashed_password": user_data["hashed_password"],
            "role": user_data.get("role", "user"),
            "emergency_contact": user_data.get("emergency_contact"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        if self.collection is None:
            uid = str(ObjectId())
            user_doc["_id"] = uid
            self._memory_users[uid] = user_doc
            return user_doc

        result = await self.collection.insert_one(user_doc)
        user_doc["_id"] = str(result.inserted_id)
        return user_doc

    async def update_emergency_contact(self, user_id: str, contact_data: Dict[str, Any]) -> bool:
        if self.collection is None:
            if user_id in self._memory_users:
                self._memory_users[user_id]["emergency_contact"] = contact_data
                return True
            return False
        result = await self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"emergency_contact": contact_data, "updated_at": datetime.utcnow()}}
        )
        return result.modified_count > 0

user_repo = UserRepository()

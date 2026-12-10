from typing import Optional, Dict, Any, List
from datetime import datetime
from bson import ObjectId
from app.core.database import get_database

class AssessmentRepository:
    def __init__(self):
        self.collection_name = "assessments"
        self._memory_assessments: List[Dict[str, Any]] = []

    @property
    def collection(self):
        db = get_database()
        if db is not None:
            return db[self.collection_name]
        return None

    async def save_assessment(self, user_id: str, modality: str, data: Dict[str, Any]) -> Dict[str, Any]:
        doc = {
            "user_id": user_id,
            "modality": modality, # 'behavioral', 'facial', 'voice', 'chat'
            "data": data,
            "created_at": datetime.utcnow()
        }
        if self.collection is not None:
            result = await self.collection.insert_one(doc)
            doc["_id"] = str(result.inserted_id)
        else:
            doc["_id"] = f"{modality}-{int(datetime.utcnow().timestamp() * 1000)}"
            self._memory_assessments.append(doc)
        return doc

    async def get_latest_by_modality(self, user_id: str, modality: str) -> Optional[Dict[str, Any]]:
        if self.collection is None:
            matches = [d for d in self._memory_assessments if d["user_id"] == user_id and d["modality"] == modality]
            return matches[-1] if matches else None
        return await self.collection.find_one(
            {"user_id": user_id, "modality": modality},
            sort=[("created_at", -1)]
        )

    async def get_user_history(self, user_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        if self.collection is None:
            matches = [d for d in self._memory_assessments if d["user_id"] == user_id]
            return list(reversed(matches[-limit:]))
        cursor = self.collection.find({"user_id": user_id}).sort("created_at", -1).limit(limit)
        results = []
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            results.append(doc)
        return results

assessment_repo = AssessmentRepository()

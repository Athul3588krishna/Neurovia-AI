from fastapi import APIRouter
from app.api.v1.endpoints import auth, assessment, chat

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(assessment.router, prefix="/assessment", tags=["Assessment"])
api_router.include_router(chat.router, prefix="/chat", tags=["AI Counsellor"])

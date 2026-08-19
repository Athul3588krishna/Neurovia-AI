from fastapi import APIRouter, Depends
from app.models.schemas.assessment import ChatMessageSchema, ChatResponseSchema
from app.core.security import get_current_user_token, TokenData
from app.services.chat_service import chat_service

router = APIRouter()

@router.post("/counsellor", response_model=ChatResponseSchema)
async def chat_with_counsellor(
    body: ChatMessageSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    result = await chat_service.generate_response(body.message, body.history)
    return ChatResponseSchema(**result)

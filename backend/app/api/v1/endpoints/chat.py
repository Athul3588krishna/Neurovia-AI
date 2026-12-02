from fastapi import APIRouter, Depends
from app.models.schemas.assessment import ChatMessageSchema, ChatResponseSchema
from app.core.security import get_current_user_token, TokenData
from app.services.chat_service import chat_service
from app.db.repositories.assessment_repository import assessment_repo
from app.db.repositories.user_repository import user_repo

router = APIRouter()

@router.post("/counsellor", response_model=ChatResponseSchema)
async def chat_with_counsellor(
    body: ChatMessageSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    result = await chat_service.generate_response(
        body.message,
        body.history,
        language=body.language or "malayalam"
    )

    sentiment_score = result.get("sentiment_score", 0.75)
    await assessment_repo.save_assessment(
        user_id=current_user.user_id,
        modality="chat",
        data={
            "sentiment": result.get("sentiment"),
            "sentiment_score": sentiment_score,
            "normalized_wellness": int(sentiment_score * 100),
            "risk_flag": result.get("risk_flag", False),
            "cbt_distortion": result.get("cbt_distortion"),
        }
    )

    if result.get("risk_flag"):
        user = await user_repo.get_by_id(current_user.user_id)
        if user and user.get("emergency_contact"):
            result["emergency_contact"] = user["emergency_contact"]

    return ChatResponseSchema(**result)

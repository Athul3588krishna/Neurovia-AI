from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from typing import Dict, Any
from datetime import datetime

from app.models.schemas.assessment import (
    BehavioralSubmitSchema, BehavioralResponseSchema,
    FacialSubmitSchema, FacialResponseSchema,
    VoiceSubmitSchema, VoiceResponseSchema,
    DashboardSummarySchema
)
from app.core.security import get_current_user_token, TokenData
from app.services.severity_engine import severity_engine
from app.services.voice_analyzer import voice_analyzer
from app.db.repositories.assessment_repository import assessment_repo

router = APIRouter()

@router.post("/behavioral", response_model=BehavioralResponseSchema)
async def submit_behavioral(
    body: BehavioralSubmitSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    if body.phq9_answers:
        raw_score = sum(body.phq9_answers)
    elif body.gad7_answers:
        raw_score = sum(body.gad7_answers)
    elif body.score is not None:
        raw_score = body.score
    else:
        raw_score = 0

    calc = severity_engine.calculate_behavioral_score(raw_score)
    saved_doc = await assessment_repo.save_assessment(
        user_id=current_user.user_id,
        modality="behavioral",
        data=calc
    )

    return BehavioralResponseSchema(
        id=saved_doc["_id"],
        score=calc["score"],
        severity=calc["severity"],
        recommendations=calc["recommendations"],
        timestamp=datetime.utcnow().isoformat()
    )

@router.post("/facial", response_model=FacialResponseSchema)
async def submit_facial(
    body: FacialSubmitSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    calc = severity_engine.calculate_facial_valence(body.emotions)
    saved_doc = await assessment_repo.save_assessment(
        user_id=current_user.user_id,
        modality="facial",
        data=calc
    )

    return FacialResponseSchema(
        id=saved_doc["_id"],
        emotions=calc["emotions"],
        dominant_emotion=calc["dominant_emotion"],
        valence_score=calc["valence_score"],
        timestamp=datetime.utcnow().isoformat()
    )

@router.post("/voice", response_model=VoiceResponseSchema)
async def submit_voice(
    body: VoiceSubmitSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    calc = severity_engine.calculate_voice_stress(
        pitch_variance=body.pitch_variance,
        rms_energy=body.rms_energy,
        stress_index=body.stress_index
    )
    saved_doc = await assessment_repo.save_assessment(
        user_id=current_user.user_id,
        modality="voice",
        data=calc
    )

    return VoiceResponseSchema(
        id=saved_doc["_id"],
        pitch_variance=calc["pitch_variance"],
        rms_energy=calc["rms_energy"],
        stress_index=calc["stress_index"],
        status=calc["status"],
        timestamp=datetime.utcnow().isoformat()
    )

@router.post("/voice/analyze", response_model=VoiceResponseSchema)
async def analyze_voice_audio(
    file: UploadFile = File(...),
    current_user: TokenData = Depends(get_current_user_token)
):
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty audio file")

    features = voice_analyzer.analyze_audio(audio_bytes)
    calc = severity_engine.calculate_voice_stress(
        pitch_variance=features["pitch_variance"],
        rms_energy=features["rms_energy"],
    )
    calc["jitter"] = features["jitter"]
    calc["shimmer"] = features["shimmer"]

    saved_doc = await assessment_repo.save_assessment(
        user_id=current_user.user_id,
        modality="voice",
        data=calc
    )

    return VoiceResponseSchema(
        id=saved_doc["_id"],
        pitch_variance=calc["pitch_variance"],
        rms_energy=calc["rms_energy"],
        stress_index=calc["stress_index"],
        status=calc["status"],
        timestamp=datetime.utcnow().isoformat()
    )

@router.get("/dashboard", response_model=DashboardSummarySchema)
async def get_dashboard_summary(
    current_user: TokenData = Depends(get_current_user_token)
):
    latest_beh = await assessment_repo.get_latest_by_modality(current_user.user_id, "behavioral")
    latest_fac = await assessment_repo.get_latest_by_modality(current_user.user_id, "facial")
    latest_voi = await assessment_repo.get_latest_by_modality(current_user.user_id, "voice")
    latest_cha = await assessment_repo.get_latest_by_modality(current_user.user_id, "chat")

    beh_data = latest_beh["data"] if latest_beh else None
    fac_data = latest_fac["data"] if latest_fac else None
    voi_data = latest_voi["data"] if latest_voi else None
    chat_sentiment = latest_cha["data"].get("sentiment_score") if latest_cha else None

    composite = severity_engine.compute_composite_wellness(
        behavioral=beh_data,
        facial=fac_data,
        voice=voi_data,
        chat_sentiment=chat_sentiment
    )

    history = await assessment_repo.get_user_history(current_user.user_id, limit=7)
    recent = []
    for item in reversed(history):
        created_at = item.get("created_at")
        date_label = created_at.strftime("%b %d") if hasattr(created_at, "strftime") else "Recent"
        item_score = item.get("data", {}).get("normalized_wellness")
        if item_score is not None:
            recent.append({"date": date_label, "score": int(item_score), "modality": item.get("modality", "")})

    return DashboardSummarySchema(
        wellness_index=composite["wellness_index"],
        risk_level=composite["risk_level"],
        risk_key=composite["risk_key"],
        last_updated=datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
        recent_assessments=recent,
        modality_breakdown=composite["modality_breakdown"],
        xai_breakdown=composite["xai_breakdown"]
    )

@router.get("/xai-breakdown")
async def get_xai_breakdown(
    current_user: TokenData = Depends(get_current_user_token)
):
    latest_beh = await assessment_repo.get_latest_by_modality(current_user.user_id, "behavioral")
    latest_fac = await assessment_repo.get_latest_by_modality(current_user.user_id, "facial")
    latest_voi = await assessment_repo.get_latest_by_modality(current_user.user_id, "voice")
    latest_cha = await assessment_repo.get_latest_by_modality(current_user.user_id, "chat")

    composite = severity_engine.compute_composite_wellness(
        behavioral=latest_beh["data"] if latest_beh else None,
        facial=latest_fac["data"] if latest_fac else None,
        voice=latest_voi["data"] if latest_voi else None,
        chat_sentiment=latest_cha["data"].get("sentiment_score") if latest_cha else None
    )

    return {
        "wellness_index": composite["wellness_index"],
        "risk_level": composite["risk_level"],
        "xai_breakdown": composite["xai_breakdown"]
    }

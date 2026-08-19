from fastapi import APIRouter, Depends, HTTPException, status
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
from app.db.repositories.assessment_repository import assessment_repo

router = APIRouter()

@router.post("/behavioral", response_model=BehavioralResponseSchema)
async def submit_behavioral(
    body: BehavioralSubmitSchema,
    current_user: TokenData = Depends(get_current_user_token)
):
    raw_score = body.score
    if not raw_score and body.phq9_answers:
        raw_score = sum(body.phq9_answers)
    raw_score = raw_score or 8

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

@router.get("/dashboard", response_model=DashboardSummarySchema)
async def get_dashboard_summary(
    current_user: TokenData = Depends(get_current_user_token)
):
    latest_beh = await assessment_repo.get_latest_by_modality(current_user.user_id, "behavioral")
    latest_fac = await assessment_repo.get_latest_by_modality(current_user.user_id, "facial")
    latest_voi = await assessment_repo.get_latest_by_modality(current_user.user_id, "voice")

    beh_data = latest_beh["data"] if latest_beh else None
    fac_data = latest_fac["data"] if latest_fac else None
    voi_data = latest_voi["data"] if latest_voi else None

    composite = severity_engine.compute_composite_wellness(
        behavioral=beh_data,
        facial=fac_data,
        voice=voi_data
    )

    recent = [
        {"date": "Mon", "score": composite["wellness_index"] + 4},
        {"date": "Tue", "score": composite["wellness_index"] - 3},
        {"date": "Wed", "score": composite["wellness_index"] + 1},
        {"date": "Thu", "score": composite["wellness_index"] - 5},
        {"date": "Fri", "score": composite["wellness_index"] + 6},
        {"date": "Sat", "score": composite["wellness_index"]},
        {"date": "Sun", "score": composite["wellness_index"]}
    ]

    return DashboardSummarySchema(
        wellness_index=composite["wellness_index"],
        risk_level=composite["risk_level"],
        risk_key=composite["risk_key"],
        last_updated=datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
        recent_assessments=recent,
        modality_breakdown=composite["modality_breakdown"]
    )

@router.get("/xai-breakdown")
async def get_xai_breakdown(
    current_user: TokenData = Depends(get_current_user_token)
):
    latest_beh = await assessment_repo.get_latest_by_modality(current_user.user_id, "behavioral")
    latest_fac = await assessment_repo.get_latest_by_modality(current_user.user_id, "facial")
    latest_voi = await assessment_repo.get_latest_by_modality(current_user.user_id, "voice")

    composite = severity_engine.compute_composite_wellness(
        behavioral=latest_beh["data"] if latest_beh else None,
        facial=latest_fac["data"] if latest_fac else None,
        voice=latest_voi["data"] if latest_voi else None
    )

    return {
        "wellness_index": composite["wellness_index"],
        "risk_level": composite["risk_level"],
        "xai_breakdown": composite["xai_breakdown"]
    }

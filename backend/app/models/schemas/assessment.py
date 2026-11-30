from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from datetime import datetime

class BehavioralSubmitSchema(BaseModel):
    phq9_answers: Optional[List[int]] = Field(default=[], description="List of 9 PHQ-9 item scores (0-3)")
    gad7_answers: Optional[List[int]] = Field(default=[], description="List of 7 GAD-7 item scores (0-3)")
    score: Optional[int] = Field(default=0, description="Total computed raw score")

class BehavioralResponseSchema(BaseModel):
    id: str
    score: int
    severity: str
    recommendations: List[str]
    timestamp: str

class FacialSubmitSchema(BaseModel):
    emotions: Dict[str, float] = Field(..., description="Emotion probabilities {happy, sad, neutral, angry, anxious, etc}")
    dominant_emotion: str = Field(default="neutral")

class FacialResponseSchema(BaseModel):
    id: str
    emotions: Dict[str, float]
    dominant_emotion: str
    valence_score: float
    timestamp: str

class VoiceSubmitSchema(BaseModel):
    pitch_variance: Optional[float] = Field(default=20.0)
    rms_energy: Optional[float] = Field(default=0.035)
    stress_index: Optional[float] = Field(default=25.0)

class VoiceResponseSchema(BaseModel):
    id: str
    pitch_variance: float
    rms_energy: float
    stress_index: float
    status: str
    timestamp: str

class DashboardSummarySchema(BaseModel):
    wellness_index: int
    risk_level: str
    risk_key: str
    last_updated: str
    recent_assessments: List[Dict[str, Any]]
    modality_breakdown: Dict[str, Any]
    xai_breakdown: Optional[Dict[str, float]] = None

class ChatMessageSchema(BaseModel):
    message: str
    history: Optional[List[Dict[str, str]]] = Field(default=[])
    language: Optional[str] = Field(default="malayalam")

class ChatResponseSchema(BaseModel):
    reply: str
    sentiment: str
    sentiment_score: Optional[float] = None
    risk_flag: bool
    cbt_distortion: Optional[str] = None
    emergency_contact: Optional[Dict[str, Any]] = None

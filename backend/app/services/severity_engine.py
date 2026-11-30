from typing import Dict, Any, List, Optional

class UnifiedSeverityEngine:
    """
    Unified Severity Engine fuses 4 data streams:
    1. Behavioral Psychometric Assessment (PHQ-9 / GAD-7) - 35% weight
    2. Facial Emotion Recognition (Valence / Affect) - 25% weight
    3. Voice Acoustic Stress Analysis (Pitch, Jitter, Shimmer, RMS) - 25% weight
    4. AI Counselling Chat Sentiment - 15% weight
    """

    @staticmethod
    def calculate_behavioral_score(raw_score: int) -> Dict[str, Any]:
        # raw_score 0-27 (PHQ-9) or 0-21 (GAD-7)
        # Normalized score: 100 = optimal wellness, 0 = severe distress
        normalized_wellness = max(0, min(100, int(100 - (raw_score / 27.0 * 100))))
        
        if raw_score >= 15:
            severity = "SEVERE"
            recommendations = [
                "Schedule a consultation with a certified mental health professional.",
                "Engage in structured Cognitive Behavioral Therapy (CBT) exercises.",
                "Contact immediate support helplines if feeling overwhelmed."
            ]
        elif raw_score >= 10:
            severity = "MODERATE"
            recommendations = [
                "Practice daily 15-minute guided meditation and progressive muscle relaxation.",
                "Maintain a structured daily routine and consistent sleep schedule.",
                "Share your feelings with a trusted friend or family member."
            ]
        elif raw_score >= 5:
            severity = "MILD"
            recommendations = [
                "Practice 10-minute daily mindfulness breathing.",
                "Maintain consistent sleep hygiene (7-8 hours/night).",
                "Engage in moderate physical exercise 3x weekly."
            ]
        else:
            severity = "MINIMAL"
            recommendations = [
                "Continue your healthy daily wellness routine.",
                "Stay connected with your social support network.",
                "Keep practicing proactive self-care and stress management."
            ]
            
        return {
            "score": raw_score,
            "normalized_wellness": normalized_wellness,
            "severity": severity,
            "recommendations": recommendations
        }

    @staticmethod
    def calculate_facial_valence(emotions: Dict[str, float]) -> Dict[str, Any]:
        # Positive emotions: happy, neutral
        # Negative emotions: sad, angry, anxious, fearful, disgusted
        happy = emotions.get("happy", 0.0)
        neutral = emotions.get("neutral", 0.0)
        sad = emotions.get("sad", 0.0)
        anxious = emotions.get("anxious", emotions.get("fear", 0.0))
        angry = emotions.get("angry", 0.0)

        valence_score = round(happy * 1.0 + neutral * 0.7 - (sad * 0.8 + anxious * 0.9 + angry * 0.7), 2)
        valence_score = max(0.0, min(1.0, valence_score))

        # Normalized wellness (0-100)
        normalized_wellness = int(valence_score * 100)

        dominant = max(emotions.items(), key=lambda x: x[1])[0] if emotions else "neutral"

        return {
            "valence_score": valence_score,
            "normalized_wellness": normalized_wellness,
            "dominant_emotion": dominant,
            "emotions": emotions
        }

    @staticmethod
    def calculate_voice_stress(pitch_variance: float, rms_energy: float, stress_index: Optional[float] = None) -> Dict[str, Any]:
        if stress_index is None:
            # Formula estimating stress index based on pitch variance and rms energy
            stress_index = min(100.0, max(0.0, (pitch_variance * 1.5) + (rms_energy * 500)))

        normalized_wellness = int(100 - stress_index)

        if stress_index >= 65:
            status = "High Acoustic Stress"
        elif stress_index >= 35:
            status = "Moderate Acoustic Stress"
        else:
            status = "Low Acoustic Stress"

        return {
            "pitch_variance": pitch_variance,
            "rms_energy": rms_energy,
            "stress_index": stress_index,
            "normalized_wellness": normalized_wellness,
            "status": status
        }

    @classmethod
    def compute_composite_wellness(
        cls,
        behavioral: Optional[Dict[str, Any]] = None,
        facial: Optional[Dict[str, Any]] = None,
        voice: Optional[Dict[str, Any]] = None,
        chat_sentiment: Optional[float] = None # 0.0 to 1.0 when assessed
    ) -> Dict[str, Any]:
        modality_scores: Dict[str, tuple[int, float]] = {}

        if behavioral is not None and "normalized_wellness" in behavioral:
            modality_scores["behavioral"] = (int(behavioral["normalized_wellness"]), 0.35)
        if facial is not None and "normalized_wellness" in facial:
            modality_scores["facial"] = (int(facial["normalized_wellness"]), 0.25)
        if voice is not None and "normalized_wellness" in voice:
            modality_scores["voice"] = (int(voice["normalized_wellness"]), 0.25)
        if chat_sentiment is not None:
            c_well = max(0, min(100, int(chat_sentiment * 100)))
            modality_scores["chat"] = (c_well, 0.15)

        if not modality_scores:
            return {
                "wellness_index": 0,
                "risk_level": "Not Assessed Yet",
                "risk_key": "NONE",
                "modality_breakdown": {
                    "behavioral": {"score": None, "label": "Not Assessed"},
                    "facial": {"score": None, "label": "Not Assessed"},
                    "voice": {"score": None, "label": "Not Assessed"},
                    "chat": {"score": None, "label": "Not Assessed"},
                },
                "xai_breakdown": {
                    "behavioral_impact": 0.0,
                    "facial_impact": 0.0,
                    "voice_impact": 0.0,
                    "chat_impact": 0.0,
                },
            }

        total_weight = sum(weight for _, weight in modality_scores.values())
        composite = int(sum(score * (weight / total_weight) for score, weight in modality_scores.values()))
        composite = max(0, min(100, composite))

        if composite >= 80:
            risk_level = "Minimal Distress"
            risk_key = "MINIMAL"
        elif composite >= 60:
            risk_level = "Mild Distress"
            risk_key = "MILD"
        elif composite >= 40:
            risk_level = "Moderate Distress"
            risk_key = "MODERATE"
        else:
            risk_level = "Severe Risk"
            risk_key = "SEVERE"

        # Explainable AI (XAI) Attribution Breakdown across assessed modalities
        weighted_distress = {
            name: (100 - score) * (weight / total_weight)
            for name, (score, weight) in modality_scores.items()
        }
        total_distress_impact = sum(weighted_distress.values()) or 1.0

        xai_breakdown = {
            "behavioral_impact": round((weighted_distress.get("behavioral", 0.0) / total_distress_impact) * 100, 1),
            "facial_impact": round((weighted_distress.get("facial", 0.0) / total_distress_impact) * 100, 1),
            "voice_impact": round((weighted_distress.get("voice", 0.0) / total_distress_impact) * 100, 1),
            "chat_impact": round((weighted_distress.get("chat", 0.0) / total_distress_impact) * 100, 1),
        }

        chat_score = modality_scores["chat"][0] if "chat" in modality_scores else None
        chat_label = (
            "Crisis" if chat_score is not None and chat_score < 30
            else "Distressed" if chat_score is not None and chat_score < 60
            else "Supportive" if chat_score is not None
            else "Not Assessed"
        )

        return {
            "wellness_index": composite,
            "risk_level": risk_level,
            "risk_key": risk_key,
            "modality_breakdown": {
                "behavioral": {
                    "score": modality_scores["behavioral"][0] if "behavioral" in modality_scores else None,
                    "label": behavioral.get("severity", "Not Assessed") if behavioral else "Not Assessed",
                },
                "facial": {
                    "score": modality_scores["facial"][0] if "facial" in modality_scores else None,
                    "label": facial.get("dominant_emotion", "Neutral").capitalize() if facial else "Not Assessed",
                },
                "voice": {
                    "score": modality_scores["voice"][0] if "voice" in modality_scores else None,
                    "label": voice.get("status", "Normal") if voice else "Not Assessed",
                },
                "chat": {
                    "score": chat_score,
                    "label": chat_label,
                },
            },
            "xai_breakdown": xai_breakdown
        }

severity_engine = UnifiedSeverityEngine()

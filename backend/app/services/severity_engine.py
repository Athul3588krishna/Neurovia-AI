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
        chat_sentiment: float = 0.75 # 0.0 to 1.0
    ) -> Dict[str, Any]:
        
        b_well = behavioral.get("normalized_wellness", 75) if behavioral else 75
        f_well = facial.get("normalized_wellness", 80) if facial else 80
        v_well = voice.get("normalized_wellness", 75) if voice else 75
        c_well = int(chat_sentiment * 100)

        # Weighted calculation: 35% behavioral, 25% facial, 25% voice, 15% chat
        composite = int(b_well * 0.35 + f_well * 0.25 + v_well * 0.25 + c_well * 0.15)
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

        # Explainable AI (XAI) Attribution Breakdown
        total_distress_impact = (100 - b_well) * 0.35 + (100 - f_well) * 0.25 + (100 - v_well) * 0.25 + (100 - c_well) * 0.15
        if total_distress_impact == 0:
            total_distress_impact = 1.0

        xai_breakdown = {
            "behavioral_impact": round(((100 - b_well) * 0.35 / total_distress_impact) * 100, 1),
            "facial_impact": round(((100 - f_well) * 0.25 / total_distress_impact) * 100, 1),
            "voice_impact": round(((100 - v_well) * 0.25 / total_distress_impact) * 100, 1),
            "chat_impact": round(((100 - c_well) * 0.15 / total_distress_impact) * 100, 1),
        }

        return {
            "wellness_index": composite,
            "risk_level": risk_level,
            "risk_key": risk_key,
            "modality_breakdown": {
                "behavioral": {"score": b_well, "label": behavioral.get("severity", "Mild") if behavioral else "Mild"},
                "facial": {"score": f_well, "label": facial.get("dominant_emotion", "Neutral").capitalize() if facial else "Positive"},
                "voice": {"score": v_well, "label": voice.get("status", "Normal") if voice else "Normal"}
            },
            "xai_breakdown": xai_breakdown
        }

severity_engine = UnifiedSeverityEngine()

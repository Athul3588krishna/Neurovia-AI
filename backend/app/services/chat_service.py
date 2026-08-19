import os
import logging
from typing import Dict, Any, List
from app.core.config import settings

logger = logging.getLogger("neurovia_chat")

CRISIS_KEYWORDS = [
    "suicide", "kill myself", "want to die", "end my life", 
    "self harm", "cutting myself", "no reason to live", "better off dead"
]

CBT_DISTORTION_PATTERNS = {
    "Catastrophizing": ["worst nightmare", "everything will fail", "disaster", "ruined forever", "nothing will get better"],
    "Black-and-White Thinking": ["always", "never", "complete failure", "total loser", "everyone hates me", "nobody cares"],
    "Emotional Reasoning": ["i feel useless so i am", "i feel guilty so i must be wrong", "i feel scared so it is dangerous"],
    "Overgeneralization": ["this always happens", "i never get anything right", "every single time", "all people are"]
}

class ChatService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self._model = None
        self._init_gemini()

    def _init_gemini(self):
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self._model = genai.GenerativeModel('gemini-1.5-flash')
                logger.info("Google Gemini API client initialized successfully.")
            except Exception as e:
                logger.warning(f"Failed to initialize Gemini API: {e}")

    def check_safety_crisis(self, message: str) -> bool:
        msg_lower = message.lower()
        return any(kw in msg_lower for kw in CRISIS_KEYWORDS)

    def detect_cbt_distortion(self, message: str) -> str:
        msg_lower = message.lower()
        for distortion, patterns in CBT_DISTORTION_PATTERNS.items():
            if any(p in msg_lower for p in patterns):
                return distortion
        return None

    async def generate_response(self, user_message: str, history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        history = history or []
        risk_flag = self.check_safety_crisis(user_message)
        cbt_distortion = self.detect_cbt_distortion(user_message)

        if risk_flag:
            return {
                "reply": (
                    "I am deeply concerned about what you are going through. Please know that your life is valuable, "
                    "and you do not have to carry this alone. If you are in immediate danger, please reach out right now:\n\n"
                    "• **National Emergency Line**: 112 / 911\n"
                    "• **Tele-MANAS Mental Health Helpline**: 14416 / 1800-891-4416\n"
                    "• **Vandrevala Foundation Helpline**: +91 9999 666 555\n\n"
                    "Please talk to a trusted friend, family member, or professional right away."
                ),
                "sentiment": "urgent_crisis",
                "risk_flag": True,
                "cbt_distortion": cbt_distortion
            }

        # System prompt for empathetic CBT counselling
        system_instructions = (
            "You are Neurovia AI, a warm, compassionate, and empathetic mental wellness assistant. "
            "Your role is to listen actively, validate feelings, suggest non-medical self-care techniques "
            "(mindfulness, breathing, journaling), and encourage helpful reflection. "
            "DO NOT diagnose medical/psychiatric conditions. Keep responses concise, supportive, and hopeful (under 120 words)."
        )

        if self._model:
            try:
                prompt = f"{system_instructions}\nUser: {user_message}\nNeurovia AI:"
                response = self._model.generate_content(prompt)
                reply_text = response.text.strip()
                return {
                    "reply": reply_text,
                    "sentiment": "empathetic",
                    "risk_flag": False,
                    "cbt_distortion": cbt_distortion
                }
            except Exception as e:
                logger.error(f"Gemini generation error: {e}")

        # Fallback intelligent empathetic response generator
        reply_text = (
            "I hear you, and it is completely valid to feel this way. Taking a moment to acknowledge your feelings "
            "is an important step. Try taking a deep, slow breath right now—in for 4 seconds, hold for 4, and exhale for 6. "
            "What is one small thing that would bring you a sense of calm or comfort right now?"
        )
        if cbt_distortion:
            reply_text = (
                f"I notice a thought pattern that sounds a bit like **{cbt_distortion}**. "
                "Sometimes our minds make feelings seem overwhelming or absolute. "
                "Let's step back together—is there another, more gentle way to view this situation?"
            )

        return {
            "reply": reply_text,
            "sentiment": "empathetic",
            "risk_flag": False,
            "cbt_distortion": cbt_distortion
        }

chat_service = ChatService()

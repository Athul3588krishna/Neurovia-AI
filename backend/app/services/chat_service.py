import re
import logging
from typing import Dict, Any, List, Optional
from app.core.config import settings

logger = logging.getLogger("neurovia_chat")

CRISIS_KEYWORDS = [
    "suicide", "kill myself", "want to die", "end my life",
    "self harm", "cutting myself", "no reason to live", "better off dead",
    # Manglish / Malayalam crisis phrases
    "marikkan", "chavan", "aathmahathya", "jeevikan vayya", "jeevikkan vayya",
    "ennikku marikkanam", "enikku marikkanam", "ആത്മഹത്യ", "മരിക്കാൻ", "ജീവിക്കാൻ വയ്യ"
]

MANGLISH_MARKERS = {
    "njan", "enik", "enikku", "enikk", "sugham", "sughamalla", "sughamilla",
    "sankadam", "vishamam", "pedi", "maduthu", "manassu", "urakkam", "karachil",
    "entha", "enthu", "enthinu", "engane", "aano", "alle", "illa", "undu", "und",
    "venam", "parayoo", "sahayam", "koode", "vallatha", "orupadu", "ningal", "ninte"
}

CBT_DISTORTION_PATTERNS = {
    "Catastrophizing": ["worst nightmare", "everything will fail", "disaster", "ruined forever", "nothing will get better", "ellam thakarnnu", "ini onnum nadakkilla"],
    "Black-and-White Thinking": ["always", "never", "complete failure", "total loser", "everyone hates me", "nobody cares", "aarum enikku illa", "ellarum enne"],
    "Emotional Reasoning": ["i feel useless so i am", "i feel guilty so i must be wrong", "i feel scared so it is dangerous"],
    "Overgeneralization": ["this always happens", "i never get anything right", "every single time", "all people are", "eppozhum ingane"]
}

GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"]


def detect_language(text: str) -> str:
    if re.search(r"[\u0D00-\u0D7F]", text):
        return "malayalam"
    words = set(re.findall(r"[a-zA-Z]+", text.lower()))
    if words & MANGLISH_MARKERS:
        return "manglish"
    return "english"


class ChatService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self._client = None
        self._init_gemini()

    def _init_gemini(self):
        if self.api_key:
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
                logger.info("Google Gemini API client (google-genai) initialized successfully.")
            except Exception as e:
                logger.warning(f"Failed to initialize Gemini API: {e}")

    def check_safety_crisis(self, message: str) -> bool:
        msg_lower = message.lower()
        return any(kw in msg_lower for kw in CRISIS_KEYWORDS)

    def detect_cbt_distortion(self, message: str) -> Optional[str]:
        msg_lower = message.lower()
        for distortion, patterns in CBT_DISTORTION_PATTERNS.items():
            if any(p in msg_lower for p in patterns):
                return distortion
        return None

    async def generate_response(
        self,
        user_message: str,
        history: List[Dict[str, str]] = None,
        language: str = "malayalam"
    ) -> Dict[str, Any]:
        history = history or []
        req_lang = (language or "malayalam").lower()
        if req_lang in ("malayalam", "ml"):
            lang = "malayalam"
        elif req_lang in ("english", "en"):
            lang = "english"
        else:
            lang = detect_language(user_message)
        risk_flag = self.check_safety_crisis(user_message)
        cbt_distortion = self.detect_cbt_distortion(user_message)

        if risk_flag:
            if lang in ("malayalam", "manglish"):
                crisis_reply = (
                    "നിങ്ങൾ കടന്നുപോകുന്ന അവസ്ഥയെക്കുറിച്ച് എനിക്ക് വലിയ കരുതലുണ്ട്. നിങ്ങളുടെ ജീവൻ വിലപ്പെട്ടതാണ്, നിങ്ങൾ തനിച്ചല്ല. "
                    "ദയവായി ഉടൻ തന്നെ സഹായം തേടുക:\n\n"
                    "• **നാഷണൽ എമർജൻസി**: 112 / 911\n"
                    "• **Tele-MANAS ഹെൽപ്പ്‌ലൈൻ**: 14416 / 1800-891-4416\n"
                    "• **ദിശ (കേരളം) ഹെൽപ്പ്‌ലൈൻ**: 1056 / 0471-2552056\n\n"
                    "ദയവായി വിശ്വസിക്കാവുന്ന ഒരു സുഹൃത്തിനോടോ കുടുംബാംഗത്തിനോടോ ഡോക്ടറോടോ ഇപ്പോൾ തന്നെ സംസാരിക്കുക."
                )
            else:
                crisis_reply = (
                    "I am deeply concerned about what you are going through. Please know that your life is valuable, "
                    "and you do not have to carry this alone. If you are in immediate danger, please reach out right now:\n\n"
                    "• **National Emergency Line**: 112 / 911\n"
                    "• **Tele-MANAS Mental Health Helpline**: 14416 / 1800-891-4416\n"
                    "• **Vandrevala Foundation Helpline**: +91 9999 666 555\n\n"
                    "Please talk to a trusted friend, family member, or professional right away."
                )

            return {
                "reply": crisis_reply,
                "sentiment": "urgent_crisis",
                "sentiment_score": 0.1,
                "risk_flag": True,
                "cbt_distortion": cbt_distortion
            }

        if lang in ("malayalam", "manglish"):
            language_rule = (
                "CRITICAL LANGUAGE RULE: You MUST write your entire reply ONLY in natural, warm, empathetic Malayalam script (മലയാളം), "
                "even if the user wrote in English or Manglish. Do NOT reply in English."
            )
        else:
            language_rule = "LANGUAGE RULE: Reply in clear, warm, empathetic English."

        system_instructions = (
            "You are Neurovia AI, a warm, compassionate, and empathetic mental wellness counsellor. "
            "Your role is to listen actively, validate feelings, suggest practical non-medical self-care techniques "
            "(mindfulness, breathing, journaling, grounding), and ask gentle reflective questions. "
            f"{language_rule} "
            "DO NOT diagnose medical or psychiatric conditions. Keep responses concise, supportive, and under 130 words."
        )

        sentiment_score = 0.45 if cbt_distortion else 0.75

        if self._client:
            from google.genai import types
            recent_history = history[-10:]
            history_lines = []
            for msg in recent_history:
                role = "User" if msg.get("sender") == "user" else "Neurovia AI"
                text = msg.get("text", "").strip()
                if text:
                    history_lines.append(f"{role}: {text}")
            conversation_block = "\n".join(history_lines)
            prompt = (
                f"{conversation_block}\nUser: {user_message}\nNeurovia AI:"
                if conversation_block
                else f"User: {user_message}\nNeurovia AI:"
            )

            for model_name in GEMINI_MODELS:
                try:
                    response = self._client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system_instructions,
                            temperature=0.7,
                            max_output_tokens=1024,
                        ),
                    )
                    if response and response.text:
                        return {
                            "reply": response.text.strip(),
                            "sentiment": "distressed" if cbt_distortion else "empathetic",
                            "sentiment_score": sentiment_score,
                            "risk_flag": False,
                            "cbt_distortion": cbt_distortion
                        }
                except Exception as e:
                    logger.warning(f"Gemini generation failed for {model_name}: {e}")

        # Fallback intelligent empathetic response generator (Malayalam script for Malayalam/Manglish)
        if lang in ("malayalam", "manglish"):
            reply_text = (
                "നിങ്ങളുടെ വികാരങ്ങൾ ഞാൻ മനസ്സിലാക്കുന്നു. ഇപ്പോൾ ഒരു നിമിഷം ശാന്തമായി ദീർഘശ്വാസം എടുക്കൂ — "
                "4 സെക്കൻഡ് ശ്വാസം ഉള്ളിലേക്ക് എടുക്കുക, 4 സെക്കൻഡ് പിടിച്ചുനിർത്തുക, 6 സെക്കൻഡ് പതുക്കെ പുറത്തുവിടുക. "
                "ഇപ്പോൾ നിങ്ങൾക്ക് ഏറ്റവും ഭാരമായി തോന്നുന്ന കാര്യം എന്താണെന്ന് പങ്കുവെക്കാമോ?"
            )
            if cbt_distortion:
                reply_text = (
                    f"നിങ്ങളുടെ ചിന്തകളിൽ **{cbt_distortion}** എന്നൊരു രീതി കാണുന്നുണ്ട്. "
                    "വിഷമമുള്ള സമയങ്ങളിൽ നമ്മുടെ മനസ്സ് കാര്യങ്ങളെ വളരെ വലുതാക്കി കാണിക്കാറുണ്ട്. "
                    "ഈ സാഹചര്യത്തെ അല്പം കൂടി സൗമ്യമായി കാണാൻ നമുക്ക് ഒരുമിച്ച് ശ്രമിക്കാമോ?"
                )
        else:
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
            "sentiment": "distressed" if cbt_distortion else "empathetic",
            "sentiment_score": sentiment_score,
            "risk_flag": False,
            "cbt_distortion": cbt_distortion
        }

chat_service = ChatService()

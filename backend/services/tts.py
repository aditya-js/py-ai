# backend/services/tts.py
from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Available voices — each has a distinct character
# alloy   → neutral, balanced
# echo    → male, clear
# fable   → expressive, warm
# onyx    → deep, authoritative
# nova    → female, friendly    ← good default for accessibility app
# shimmer → soft, gentle


def text_to_speech(text: str, voice: str = "nova") -> dict:

    if not text or not text.strip():
        return {"success": False, "error": "Empty text provided"}

    # Sanitize — TTS has a 4096 char limit per request
    text = text.strip()[:4096]

    try:
        response = client.audio.speech.create(
            model="tts-1",  # tts-1 = fast, tts-1-hd = higher quality
            voice=voice,
            input=text,
            response_format="mp3",  # mp3 plays natively in all browsers
            speed=0.95,  # slightly slower — better for accessibility
        )

        # response.content gives us raw bytes
        audio_bytes = response.content

        return {
            "success": True,
            "audio_bytes": audio_bytes,
            "size_kb": round(len(audio_bytes) / 1024, 2),
        }

    except Exception as e:
        return {"success": False, "error": str(e)}

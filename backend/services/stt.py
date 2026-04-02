from openai import OpenAI
from dotenv import load_dotenv
from fastapi import File
import os
import io

load_dotenv()

print(os.getenv("OPENAI_API_KEY"))

openAICleint = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def transcribe_audio(file_byte: bytes) -> dict:

    audio_file = ("audio.webm", io.BytesIO(file_byte), "audio/webm")

    try:
        response = openAICleint.audio.transcriptions.create(
            file=audio_file, model="gpt-4o-mini-2024-07-18", language="en"
        )

        print(f"Transcription response: {response}")

        return {
            "success": True,
            "transcript": response.text,
            "language": response.language,
            "duration": response.duration,
        }

    except Exception as e:
        print(f"Error during transcription: {e}")
        return {"success": False, "error": str(e)}

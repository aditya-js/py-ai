# backend/services/asl_mapper.py
from google import genai
from google.genai import types
from dotenv import load_dotenv
import os
import json

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = """You are an ASL (American Sign Language) fingerspelling assistant.

Convert the given English sentence into a fingerspelling sequence.
Fingerspelling means spelling each word letter by letter.

RULES:
1. Convert each word to its letters
2. Use a space marker between words: use "_" to represent a pause between words
3. Keep numbers as spelled words (e.g. 1 → O N E)
4. Remove punctuation
5. Uppercase all letters
6. Return ONLY a JSON object — no explanation

OUTPUT FORMAT:
{
  "gloss": "simplified ASL version of the sentence",
  "letters": ["H","E","L","L","O","_","W","O","R","L","D"],
  "word_count": 2,
  "letter_count": 11
}

EXAMPLES:
Input: "Hello"
Output: {"gloss": "HELLO", "letters": ["H","E","L","L","O"], "word_count": 1, "letter_count": 5}

Input: "Thank you"
Output: {"gloss": "THANK YOU", "letters": ["T","H","A","N","K","_","Y","O","U"], "word_count": 2, "letter_count": 9}

Input: "I love you"
Output: {"gloss": "I LOVE YOU", "letters": ["I","_","L","O","V","E","_","Y","O","U"], "word_count": 3, "letter_count": 10}
"""


def map_to_asl_sequence(sentence: str) -> dict:
    """
    Converts an English sentence to a fingerspelling letter sequence.
    Returns letters array that the frontend avatar will animate through.
    """
    if not sentence or not sentence.strip():
        return {"success": False, "error": "Empty sentence"}

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",  # force JSON output
                temperature=0.1,
            ),
            contents=f"Convert this to ASL fingerspelling: {sentence.strip()}",
        )

        data = json.loads(response.text)

        return {
            "success": True,
            "original": sentence,
            "gloss": data.get("gloss", ""),
            "letters": data.get("letters", []),
            "word_count": data.get("word_count", 0),
            "letter_count": data.get("letter_count", 0),
        }

    except Exception as e:
        # Fallback — simple manual conversion if Gemini fails
        letters = []
        for char in sentence.upper():
            if char == " ":
                letters.append("_")
            elif char.isalpha():
                letters.append(char)

        return {
            "success": True,
            "original": sentence,
            "gloss": sentence.upper(),
            "letters": letters,
            "word_count": len(sentence.split()),
            "letter_count": len(letters),
            "fallback": True,
        }

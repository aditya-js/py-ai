# backend/services/sentence_assembler.py
from google import genai
from google.genai import types
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_PROMPT = """You are an ASL (American Sign Language) interpreter assistant.

You receive a sequence of letters detected from hand signs, one at a time.
The sequence may contain:
- Correct letters spelling real words
- Occasional wrong letters (classifier errors)
- Missing letters (signs that weren't detected)
- Extra repeated letters (held signs detected multiple times)

Your job:
1. Infer the most likely intended words and sentence
2. Fix obvious spelling errors using context
3. Return a clean, natural English sentence
4. If the letters clearly spell something, keep it faithful
5. If ambiguous, pick the most common/natural interpretation

RULES:
- Return ONLY the assembled sentence — no explanation, no punctuation beyond natural use
- If letters make no sense at all, return: Could not interpret signs
- Keep it concise — ASL sentences are shorter than English ones
- Never add words that aren't implied by the letters

EXAMPLES:
Input: ["H","E","L","L","O"]          → Hello
Input: ["T","H","K","Y","O","U"]      → Thank you
Input: ["H","E","L","P"]              → Help
Input: ["W","H","R","Y","O","U"]      → Where are you
Input: ["I","L","Y"]                  → I love you
Input: ["G","O","O","D","M","R","N"]  → Good morning
"""


def assemble_sentence(letters: list[str], context: str = "") -> dict:
    """
    Takes a list of detected letters, returns a natural sentence.
    Uses Gemini flash — fast and free tier friendly.

    context: previous sentence — helps Gemini understand conversation flow
    """
    if not letters:
        return {"success": False, "error": "No letters provided"}

    # Clean — uppercase, strip whitespace, remove empty strings
    clean_letters = [l.upper().strip() for l in letters if l.strip()]

    if not clean_letters:
        return {"success": False, "error": "No valid letters after cleaning"}

    # Build prompt
    letters_str = " ".join(clean_letters)
    user_message = f"Letters detected: [{letters_str}]"

    if context:
        user_message += f'\nPrevious sentence for context: "{context}"'

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.3,  # low temp — consistent, predictable output
                max_output_tokens=100,  # sentences are short
            ),
            contents=user_message,
        )

        sentence = response.text.strip()

        return {
            "success": True,
            "sentence": sentence,
            "input_letters": clean_letters,
            "letter_count": len(clean_letters),
        }

    except Exception as e:
        return {"success": False, "error": str(e)}

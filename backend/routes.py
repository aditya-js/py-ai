from fastapi import APIRouter, UploadFile, HTTPException
from fastapi.responses import StreamingResponse
from services import stt, tts, hand_detector
import io
from pydantic import BaseModel
from services.sign_classifier import classifier
from services.sentence_assembler import assemble_sentence


class HandDetectRequest(BaseModel):
    image: str


router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/transcribe")
async def transcript(audio: UploadFile):
    print(f"Received file: {audio.filename}, content type: {audio.content_type}")
    audio_bytes = await audio.read()
    print(f"Read {len(audio_bytes)} bytes from the uploaded file.")
    result = stt.transcribe_audio(audio_bytes)

    if not result["success"]:
        return HTTPException(status_code=500, detail="Transcription failed")

    return result  # {"data": {"transcript": "This is a placeholder transcript."}}


@router.post("/speak")
async def speak(text: str):

    result = tts.text_to_speech(text)

    if not result["success"]:
        return HTTPException(status_code=500, detail="TTS failed")

    return StreamingResponse(
        io.BytesIO(result["audio_bytes"]),
        media_type="audio/mpeg",
        headers={
            "Content-Disposition": "inline",  # play in browser, not download
            "X-Audio-Size": str(result["size_kb"]),
        },
    )


@router.post("/detect-hand")
async def hand_detect(request: HandDetectRequest):
    # print(f"Received file: {request.image}")

    result = hand_detector.detect_hand(request.image)

    # print(f"Adiiiiiiiiiiii: {result}")

    if not result.detected:
        raise HTTPException(status_code=400, detail="Hand detection failed")

    return result


# backend/main.py — add below /detect-hand


class ClassifyRequest(BaseModel):
    landmarks: list  # 21 landmark dicts from /detect-hand


@router.post("/classify-sign")
async def classify_sign(request: ClassifyRequest):
    """
    Takes 21 landmarks, returns predicted ASL letter.
    Called after /detect-hand succeeds.
    """
    if len(request.landmarks) != 21:
        raise HTTPException(
            status_code=400,
            detail=f"Expected 21 landmarks, got {len(request.landmarks)}",
        )

    result = classifier.predict(request.landmarks)

    if not result["success"]:
        raise HTTPException(status_code=500, detail=result["error"])

    print(f"🤟 Predicted: {result['letter']} ({result['confidence_pct']}%)")
    return result


class AssembleRequest(BaseModel):
    letters: list[str]
    context: str = ""  # previous sentence for conversation continuity


@router.post("/assemble")
async def assemble(request: AssembleRequest):
    """
    Takes array of detected letters, returns natural sentence via Gemini.
    """
    if not request.letters:
        raise HTTPException(status_code=400, detail="No letters provided")

    print(f"📝 Assembling letters: {request.letters}")

    result = assemble_sentence(request.letters, request.context)

    if not result["success"]:
        raise HTTPException(status_code=500, detail=result["error"])

    print(f"✅ Assembled: '{result['sentence']}'")
    return result


# backend/main.py — add below /assemble

from services.asl_mapper import map_to_asl_sequence


class ASLSequenceRequest(BaseModel):
    sentence: str


@router.post("/asl-sequence")
async def asl_sequence(request: ASLSequenceRequest):
    """
    Converts English sentence → ASL fingerspelling letter sequence.
    Frontend uses this to drive the avatar animation.
    """
    if not request.sentence.strip():
        raise HTTPException(status_code=400, detail="Empty sentence")

    print(f"🤟 Mapping to ASL: '{request.sentence}'")

    result = map_to_asl_sequence(request.sentence)

    if not result["success"]:
        raise HTTPException(status_code=500, detail=result["error"])

    print(f"✅ Sequence: {result['letters']}")
    return result

from fastapi import APIRouter, UploadFile, HTTPException
from fastapi.responses import StreamingResponse
from services import stt, tts, hand_detector
import io
from pydantic import BaseModel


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


@router.post("/hand-detect")
async def hand_detect(request: HandDetectRequest):
    # print(f"Received file: {request.image}")

    result = hand_detector.detect_hand(request.image)

    # print(f"Adiiiiiiiiiiii: {result}")

    if not result.detected:
        raise HTTPException(status_code=400, detail="Hand detection failed")

    return result

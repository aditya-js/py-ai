import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision
from mediapipe.tasks.python.vision import HandLandmarkerOptions, HandLandmarker
import numpy as np
import base64
import cv2  # opencv — reads/writes images
from dataclasses import dataclass
import os
import threading

# MediaPipe hands solution
mp_hands = mp.tasks.vision.HandLandmarker

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "hand_landmarker.task")
DETECTION_CONFIDENCE = 0.5
PRESENCE_CONFIDENCE = 0.5
TRACKING_CONFIDENCE = 0.4

_landmarker = None
_landmarker_lock = threading.Lock()


@dataclass
class Landmark:
    id: int
    x: float  # normalized 0.0 → 1.0  (left to right)
    y: float  # normalized 0.0 → 1.0  (top to bottom)
    z: float  # depth — negative = closer to camera


@dataclass
class HandResult:
    detected: bool
    landmarks: list  # list of 21 Landmark objects
    handedness: str  # "Left" or "Right"
    confidence: float


def base64_to_image(base64_string):
    if "," in base64_string:
        base64_string = base64_string.split(",")[1]

    img_data = base64.b64decode(base64_string)
    np_arr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    return img


def get_landmarker():
    global _landmarker

    if _landmarker is None:
        with _landmarker_lock:
            if _landmarker is None:
                base_options = mp_python.BaseOptions(model_asset_path=MODEL_PATH)
                options = HandLandmarkerOptions(
                    base_options=base_options,
                    running_mode=mp_vision.RunningMode.IMAGE,
                    num_hands=1,
                    min_hand_detection_confidence=DETECTION_CONFIDENCE,
                    min_hand_presence_confidence=PRESENCE_CONFIDENCE,
                    min_tracking_confidence=TRACKING_CONFIDENCE,
                )
                _landmarker = HandLandmarker.create_from_options(options)

    return _landmarker


def detect_hand(base64_string):
    img = base64_to_image(base64_string)

    if img is None:
        return HandResult(detected=False, landmarks=[], handedness="", confidence=0.0)

    print(f"Image shape: {img.shape}, dtype: {img.dtype}")

    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
    landmarker = get_landmarker()

    print("Running hand detection...")

    results = landmarker.detect(mp_image)

    if not results.hand_landmarks or len(results.hand_landmarks) < 1:
        return HandResult(
            detected=False, landmarks=[], handedness="", confidence=0.0
        )

    raw_landmarks = results.hand_landmarks[0]
    handed_info = results.handedness[0][0]
    landmarks = []
    for lm in raw_landmarks:
        landmarks.append({"x": lm.x, "y": lm.y, "z": lm.z})

    print(f"Detection results 1: {results}")
    print(f"Detection results 1: {handed_info} {handed_info.display_name}")

    return HandResult(
        detected=True,
        landmarks=landmarks,
        handedness=handed_info.display_name,
        confidence=handed_info.score,
    )

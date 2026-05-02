# backend/data_collection_images.py
# Run: python data_collection_images.py

import cv2
import csv
import os
import base64
import numpy as np
from services.hand_detector import detect_hand

# ── Config ───────────────────────────────────────────────────
IMAGE_DIR = "asl_images"  # folder with A.png, B.png ...
OUTPUT_CSV = "models/asl_landmarks.csv"
AUGMENTS_PER_IMAGE = 50  # generate 50 variations per letter
LETTERS = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")

os.makedirs("models", exist_ok=True)


# ── Normalization (same as before — must stay identical) ─────


def normalize_landmarks(landmarks: list) -> list:
    wrist_x = landmarks[0]["x"]
    wrist_y = landmarks[0]["y"]
    wrist_z = landmarks[0]["z"]

    translated = [
        {
            "x": lm["x"] - wrist_x,
            "y": lm["y"] - wrist_y,
            "z": lm["z"] - wrist_z,
        }
        for lm in landmarks
    ]

    all_values = [v for lm in translated for v in [lm["x"], lm["y"], lm["z"]]]
    max_val = max(abs(v) for v in all_values) or 1.0

    normalized = [
        [lm["x"] / max_val, lm["y"] / max_val, lm["z"] / max_val] for lm in translated
    ]

    return [val for point in normalized for val in point]


# ── Augmentation ─────────────────────────────────────────────
# Since we only have 1 image per letter, we create variations
# by applying small random transforms. This prevents overfitting.


def augment_image(image: np.ndarray) -> np.ndarray:
    """
    Apply random transforms to create a variation of the image.
    Keeps the hand shape intact — only position/size/brightness changes.
    """
    h, w = image.shape[:2]
    augmented = image.copy()

    # 1. Random brightness shift  (-30 to +30)
    brightness = np.random.randint(-30, 30)
    augmented = cv2.convertScaleAbs(augmented, alpha=1, beta=brightness)

    # 2. Random scale (0.85x to 1.15x)
    scale = np.random.uniform(0.85, 1.15)
    new_w = int(w * scale)
    new_h = int(h * scale)
    scaled = cv2.resize(augmented, (new_w, new_h))

    # Crop or pad back to original size
    if scale >= 1.0:
        # Cropped center
        x_start = (new_w - w) // 2
        y_start = (new_h - h) // 2
        augmented = scaled[y_start : y_start + h, x_start : x_start + w]
    else:
        # Pad with black border
        augmented = np.zeros_like(image)
        x_start = (w - new_w) // 2
        y_start = (h - new_h) // 2
        augmented[y_start : y_start + new_h, x_start : x_start + new_w] = scaled

    # 3. Random horizontal shift (-20px to +20px)
    shift_x = np.random.randint(-20, 20)
    shift_y = np.random.randint(-20, 20)
    M = np.float32([[1, 0, shift_x], [0, 1, shift_y]])
    augmented = cv2.warpAffine(augmented, M, (w, h))

    # 4. Random small rotation (-10° to +10°)
    angle = np.random.uniform(-10, 10)
    center = (w // 2, h // 2)
    R = cv2.getRotationMatrix2D(center, angle, 1.0)
    augmented = cv2.warpAffine(augmented, R, (w, h))

    # 5. Random gaussian noise
    noise = np.random.normal(0, 3, augmented.shape).astype(np.int16)
    augmented = np.clip(augmented.astype(np.int16) + noise, 0, 255).astype(np.uint8)

    return augmented


def image_to_base64(image: np.ndarray) -> str:
    """Convert OpenCV image → base64 string (same format as React canvas)"""
    _, buffer = cv2.imencode(".png", image)
    return base64.b64encode(buffer).decode("utf-8")


# ── Main collection loop ──────────────────────────────────────


def process_letter(letter: str, writer: csv.writer) -> dict:
    """
    Process one letter:
    1. Load its PNG
    2. Detect hand on original
    3. Generate augmented variations
    4. Detect hand on each variation
    5. Save all valid detections to CSV
    """
    image_path = os.path.join(IMAGE_DIR, f"{letter}.png")

    # Also try lowercase filename
    if not os.path.exists(image_path):
        image_path = os.path.join(IMAGE_DIR, f"{letter.lower()}.png")

    if not os.path.exists(image_path):
        print(f"  ⚠️  Skipping '{letter}' — no image found at {image_path}")
        return {"letter": letter, "saved": 0, "failed": 0}

    original = cv2.imread(image_path)
    if original is None:
        print(f"  ❌ Could not read image: {image_path}")
        return {"letter": letter, "saved": 0, "failed": 0}

    print(f"\n  Processing '{letter}' from {image_path}")

    saved = 0
    failed = 0

    # Build list: original + N augmented versions
    images_to_process = [original] + [
        augment_image(original) for _ in range(AUGMENTS_PER_IMAGE - 1)
    ]

    for i, img in enumerate(images_to_process):
        base64_str = image_to_base64(img)
        result = detect_hand(base64_str)

        if result.detected:
            lm_dicts = [
                {"x": lm["x"], "y": lm["y"], "z": lm["z"]} for lm in result.landmarks
            ]
            features = normalize_landmarks(lm_dicts)
            writer.writerow([letter] + features)
            saved += 1
        else:
            failed += 1

        # Progress indicator
        progress = int(((i + 1) / len(images_to_process)) * 20)
        bar = "█" * progress + "░" * (20 - progress)
        print(
            f"  [{bar}] {i+1}/{len(images_to_process)} — ✅{saved} ❌{failed}", end="\r"
        )

    print(f"  [{('█'*20)}] done — ✅ {saved} saved  ❌ {failed} no-detection")
    return {"letter": letter, "saved": saved, "failed": failed}


def main():
    # Validate image folder exists
    if not os.path.exists(IMAGE_DIR):
        print(f"❌ Image folder not found: {IMAGE_DIR}")
        print(f"   Create it and add A.png, B.png ... Z.png")
        return

    available = [
        l
        for l in LETTERS
        if os.path.exists(os.path.join(IMAGE_DIR, f"{l}.png"))
        or os.path.exists(os.path.join(IMAGE_DIR, f"{l.lower()}.png"))
    ]

    print("=" * 50)
    print("  ASL Data Collection — from Images")
    print("=" * 50)
    print(f"  Images found : {len(available)}/26 letters")
    print(f"  Found        : {' '.join(available)}")
    missing = [l for l in LETTERS if l not in available]
    if missing:
        print(f"  Missing      : {' '.join(missing)}")
    print(f"  Augments/img : {AUGMENTS_PER_IMAGE}")
    print(f"  Output       : {OUTPUT_CSV}")
    print("=" * 50)

    # Write CSV header
    with open(OUTPUT_CSV, "w", newline="") as f:
        writer = csv.writer(f)
        feature_cols = [f"{axis}{i}" for i in range(21) for axis in ["x", "y", "z"]]
        writer.writerow(["label"] + feature_cols)

    # Process each letter
    results = []
    with open(OUTPUT_CSV, "a", newline="") as f:
        writer = csv.writer(f)
        for letter in available:
            result = process_letter(letter, writer)
            results.append(result)

    # Summary
    print(f"\n{'='*50}")
    print("  SUMMARY")
    print(f"{'='*50}")
    total_saved = sum(r["saved"] for r in results)
    total_failed = sum(r["failed"] for r in results)

    for r in results:
        status = "✅" if r["saved"] >= 20 else "⚠️ " if r["saved"] > 0 else "❌"
        print(f"  {status} {r['letter']} — {r['saved']} samples")

    print(f"\n  Total samples saved : {total_saved}")
    print(f"  Total failed (no hand detected) : {total_failed}")

    if total_saved > 0:
        print(f"\n✅ Dataset ready → {OUTPUT_CSV}")
        print(f"   Next: python train_model.py")
    else:
        print(f"\n❌ No samples saved.")
        print(f"   Check that your images clearly show a hand sign.")


if __name__ == "__main__":
    main()

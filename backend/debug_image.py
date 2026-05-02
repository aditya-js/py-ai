# backend/debug_image.py
# Run: python debug_image.py A
# Opens the image and shows what MediaPipe sees

import sys
import cv2
import base64
from services.hand_detector import detect_hand

letter = sys.argv[1].upper() if len(sys.argv) > 1 else "A"
path = f"asl_images/{letter}.png"

image = cv2.imread(path)
if image is None:
    print(f"❌ Cannot read {path}")
    sys.exit(1)

# Show original
cv2.imshow(f"Original — {letter}", image)

# Try detection
_, buffer = cv2.imencode(".png", image)
base64_str = base64.b64encode(buffer).decode("utf-8")
result = detect_hand(base64_str)

if result.detected:
    print(f"✅ Hand detected — {result.handedness}, confidence {result.confidence}")

    # Draw landmarks on image for visual check
    h, w = image.shape[:2]
    for lm in result.landmarks:
        # print(f"{lm['x']}")
        # print(f"  Landmark: x={lm.x:.3f}, y={lm.y:.3f}, z={lm.z:.3f}")
        x = int(lm["x"] * w)
        y = int(lm["y"] * h)
        cv2.circle(image, (x, y), 5, (0, 255, 0), -1)

    cv2.imshow(f"Landmarks — {letter}", image)
else:
    print(f"❌ No hand detected in {path}")
    print("   Try: cleaner background, better lighting, full hand visible")

cv2.waitKey(0) & 0xFF == ord("q")  # Press 'q' to close windows

cv2.destroyAllWindows()

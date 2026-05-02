# backend/services/sign_classifier.py
import pickle
import numpy as np
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "asl_classifier.pkl")
ENCODER_PATH = os.path.join(BASE_DIR, "models", "label_encoder.pkl")


class SignClassifier:
    """
    Loads trained model once at startup — not on every request.
    This is the singleton pattern for ML models.
    """

    def __init__(self):
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                f"Model not found at {MODEL_PATH}. Run: python train_model.py"
            )

        with open(MODEL_PATH, "rb") as f:
            self.model = pickle.load(f)

        with open(ENCODER_PATH, "rb") as f:
            self.encoder = pickle.load(f)

        print("✅ Sign classifier loaded")

    def normalize_landmarks(self, landmarks: list) -> np.ndarray:
        """Same normalization as data collection — must match exactly"""
        wrist = landmarks[0]
        wrist_x, wrist_y, wrist_z = wrist["x"], wrist["y"], wrist["z"]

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
            [lm["x"] / max_val, lm["y"] / max_val, lm["z"] / max_val]
            for lm in translated
        ]

        features = [val for point in normalized for val in point]
        return np.array(features).reshape(1, -1)  # shape (1, 63) for sklearn

    def predict(self, landmarks: list) -> dict:

        if len(landmarks) != 21:
            return {"success": False, "error": "Need exactly 21 landmarks"}

        try:
            features = self.normalize_landmarks(landmarks)

            # predict_proba gives probability for each class
            # shape: (1, 26) — one probability per letter
            probabilities = self.model.predict_proba(features)[0]

            # Top 3 predictions
            top3_indices = np.argsort(probabilities)[::-1][:3]

            predictions = [
                {
                    "letter": self.encoder.classes_[idx],
                    "confidence": round(float(probabilities[idx]), 3),
                    "confidence_pct": round(float(probabilities[idx]) * 100, 1),
                }
                for idx in top3_indices
            ]

            top = predictions[0]

            return {
                "success": True,
                "letter": top["letter"],
                "confidence": top["confidence"],
                "confidence_pct": top["confidence_pct"],
                "top3": predictions,
            }

        except Exception as e:
            return {"success": False, "error": str(e)}


# Singleton — created once when module loads
# FastAPI imports this, model stays in memory
classifier = SignClassifier()

# backend/train_model.py
# Run: python train_model.py

import pandas as pd
import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score

CSV_PATH = "models/asl_landmarks.csv"
MODEL_PATH = "models/asl_classifier.pkl"
ENCODER_PATH = "models/label_encoder.pkl"


def train():
    print("📂 Loading dataset...")
    df = pd.read_csv(CSV_PATH)

    print(f"   Total samples : {len(df)}")
    print(f"   Letters found : {sorted(df['label'].unique())}")
    print(f"   Samples/letter: {df['label'].value_counts().min()} min")

    # ── Prepare features and labels ──────────────────────────

    X = df.drop("label", axis=1).values  # shape: (N, 63)
    y = df["label"].values  # shape: (N,)  e.g. ["A","A","B"...]

    # Encode letters → integers (RandomForest needs numbers)
    # A=0, B=1, C=2 ... Z=25
    encoder = LabelEncoder()
    y_encoded = encoder.fit_transform(y)

    print(f"\n   Classes: {list(encoder.classes_)}")

    # ── Train / Test split ───────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y_encoded,
        test_size=0.2,  # 20% held out for testing
        random_state=42,
        stratify=y_encoded,  # equal distribution of each letter
    )

    print(f"\n🏋️  Training on {len(X_train)} samples...")

    # ── Train RandomForest ───────────────────────────────────
    # RandomForest = many decision trees voting together
    # Great for small-medium datasets, fast to train, no GPU needed
    model = RandomForestClassifier(
        n_estimators=200,  # 200 trees — more = better accuracy, slower train
        max_depth=20,  # max depth per tree
        min_samples_split=4,
        random_state=42,
        n_jobs=-1,  # use all CPU cores
    )

    model.fit(X_train, y_train)

    # ── Evaluate ─────────────────────────────────────────────
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"\n📊 Results:")
    print(f"   Accuracy: {accuracy * 100:.1f}%")
    print(f"\n   Per-letter report:")
    print(classification_report(y_test, y_pred, target_names=encoder.classes_))

    # ── Save model + encoder ──────────────────────────────────
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)

    with open(ENCODER_PATH, "wb") as f:
        pickle.dump(encoder, f)

    print(f"✅ Model saved  → {MODEL_PATH}")
    print(f"✅ Encoder saved → {ENCODER_PATH}")

    # Feature importance — which landmarks matter most
    importances = model.feature_importances_
    feature_names = [f"{axis}{i}" for i in range(21) for axis in ["x", "y", "z"]]
    top_features = sorted(
        zip(feature_names, importances), key=lambda x: x[1], reverse=True
    )[:10]

    print(f"\n🔍 Top 10 most important landmarks:")
    for name, importance in top_features:
        bar = "█" * int(importance * 200)
        print(f"   {name:6s} {bar} {importance:.4f}")


if __name__ == "__main__":
    train()

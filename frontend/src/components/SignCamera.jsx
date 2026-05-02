// frontend/src/components/SignCamera.jsx
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Chip,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import StopIcon from "@mui/icons-material/Stop";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import axios from "axios";

const API_URL = "http://localhost:8000/api";
const FRAME_INTERVAL_MS = 100; // capture + send frame every 100ms = 10 fps

// MediaPipe connection pairs — which landmark dots to connect
const CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4], // thumb
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8], // index
  [0, 9],
  [9, 10],
  [10, 11],
  [11, 12], // middle
  [0, 13],
  [13, 14],
  [14, 15],
  [15, 16], // ring
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20], // pinky
  [5, 9],
  [9, 13],
  [13, 17], // palm
];

export default function SignCamera({ onLandmarks, onSign }) {
  const [isActive, setIsActive] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [handedness, setHandedness] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [fps, setFps] = useState(0);

  const videoRef = useRef(null); // the <video> element
  const canvasRef = useRef(null); // the overlay <canvas>
  const streamRef = useRef(null); // webcam MediaStream
  const intervalRef = useRef(null); // setInterval handle
  const frameCountRef = useRef(0); // for FPS calculation

  // ── Start webcam ─────────────────────────────────────────

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user", // front camera on mobile
        },
      });

      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      setIsActive(true);
      startFrameLoop();
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  // ── Stop webcam ──────────────────────────────────────────

  const stopCamera = () => {
    // Stop frame sending loop
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Stop webcam stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    setIsActive(false);
    setHandDetected(false);
  };

  // ── Frame capture + send loop ────────────────────────────

  const startFrameLoop = () => {
    // FPS tracker — count frames per second
    let fpsCounter = 0;
    const fpsInterval = setInterval(() => {
      setFps(fpsCounter);
      fpsCounter = 0;
    }, 1000);

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || !canvasRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      // Match canvas size to video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw current video frame onto canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Capture as base64 PNG — this is what we send to backend
      const base64Image = canvas.toDataURL("image/png");

      fpsCounter++;

      try {
        // Step 1: Detect landmarks
        const detectRes = await axios.post(`${API_URL}/detect-hand`, {
          image: base64Image,
        });

        const { detected, landmarks, handedness, confidence } = detectRes.data;
        setHandDetected(detected);

        if (detected) {
          setHandedness(handedness);
          setConfidence(Math.round(confidence * 100));
          drawLandmarks(ctx, landmarks, canvas.width, canvas.height);

          // Step 2: Classify the sign
          const classifyRes = await axios.post(`${API_URL}/classify-sign`, {
            landmarks,
          });

          if (classifyRes.data.success) {
            const { letter, confidence_pct, top3 } = classifyRes.data;

            // Draw predicted letter on canvas
            ctx.save();
            ctx.scale(-1, 1);
            ctx.translate(-canvas.width, 0);
            ctx.fillStyle = "rgba(108, 99, 255, 0.95)";
            ctx.font = "bold 56px DM Sans";
            ctx.fillText(letter, canvas.width - 80, canvas.height - 20);

            // Draw confidence
            ctx.fillStyle = "rgba(255,255,255,0.7)";
            ctx.font = "16px DM Sans";
            ctx.fillText(
              `${confidence_pct}%`,
              canvas.width - 50,
              canvas.height - 20
            );

            ctx.restore();

            // Lift data up to parent
            onLandmarks?.(landmarks);
            onSign?.({ letter, confidence_pct, top3 });
          }
        } else {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        }
      } catch (err) {
        console.warn("Frame error:", err.message);
      }
    }, FRAME_INTERVAL_MS);

    // Cleanup FPS interval when camera stops
    const originalStop = stopCamera;
    return () => clearInterval(fpsInterval);
  };

  // ── Draw landmarks on canvas ─────────────────────────────

  const drawLandmarks = (ctx, landmarks, width, height) => {
    // Redraw video frame first (clean slate)
    ctx.drawImage(videoRef.current, 0, 0, width, height);

    // ── Draw connection lines (skeleton) ──
    ctx.strokeStyle = "rgba(108, 99, 255, 0.8)"; // purple lines
    ctx.lineWidth = 2;

    CONNECTIONS.forEach(([startIdx, endIdx]) => {
      const start = landmarks[startIdx];
      const end = landmarks[endIdx];

      // Landmarks are normalized 0-1, multiply by canvas size for pixel coords
      ctx.beginPath();
      ctx.moveTo(start.x * width, start.y * height);
      ctx.lineTo(end.x * width, end.y * height);
      ctx.stroke();
    });

    // ── Draw landmark dots ──
    landmarks.forEach((lm, i) => {
      const x = lm.x * width;
      const y = lm.y * height;

      // Fingertip landmarks (4, 8, 12, 16, 20) — bigger, brighter
      const isTip = [4, 8, 12, 16, 20].includes(i);

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 7 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isTip
        ? "rgba(0, 191, 166, 0.9)" // teal for fingertips
        : "rgba(255, 255, 255, 0.8)"; // white for other joints
      ctx.fill();

      // Outline
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // ── Draw wrist label ──
    const wrist = landmarks[0];
    ctx.fillStyle = "rgba(108, 99, 255, 0.9)";
    ctx.font = "bold 13px DM Sans";
    ctx.fillText(
      `${handedness} hand`,
      wrist.x * width - 30,
      wrist.y * height + 20
    );
  };

  // Cleanup on unmount
  useEffect(() => () => stopCamera(), []);

  return (
    <Box>
      {/* Camera viewport */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "4/3",
          bgcolor: "#000",
          borderRadius: 3,
          overflow: "hidden",
          border: "1px solid",
          borderColor: handDetected
            ? "secondary.main" // teal when hand detected
            : "rgba(255,255,255,0.08)",
          transition: "border-color 0.3s ease",
        }}
      >
        {/* Hidden video element — source feed */}
        <video ref={videoRef} style={{ display: "none" }} muted playsInline />

        {/* Canvas — shows video + landmark overlay */}
        <canvas
          ref={canvasRef}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)", // mirror — feels natural for user
          }}
        />

        {/* Placeholder when camera is off */}
        {!isActive && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
            }}
          >
            <CameraAltIcon
              sx={{ fontSize: 48, color: "rgba(255,255,255,0.2)" }}
            />
            <Typography variant="caption" color="text.secondary">
              Camera off
            </Typography>
          </Box>
        )}

        {/* Live indicator */}
        {isActive && (
          <Box sx={{ position: "absolute", top: 12, left: 12 }}>
            <Chip
              icon={
                <FiberManualRecordIcon
                  sx={{ fontSize: "10px !important", color: "error.main" }}
                />
              }
              label={`LIVE  ${fps} fps`}
              size="small"
              sx={{
                bgcolor: "rgba(0,0,0,0.6)",
                color: "white",
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: 1,
              }}
            />
          </Box>
        )}

        {/* Hand detected badge */}
        {isActive && (
          <Box sx={{ position: "absolute", top: 12, right: 12 }}>
            <Chip
              label={
                handDetected ? `✋ ${handedness} · ${confidence}%` : "No hand"
              }
              size="small"
              color={handDetected ? "secondary" : "default"}
              sx={{
                bgcolor: handDetected
                  ? "rgba(0, 191, 166, 0.2)"
                  : "rgba(0,0,0,0.6)",
                color: handDetected ? "secondary.main" : "text.secondary",
                fontSize: "0.7rem",
                fontWeight: 600,
                border: "1px solid",
                borderColor: handDetected
                  ? "secondary.main"
                  : "rgba(255,255,255,0.1)",
              }}
            />
          </Box>
        )}
      </Box>

      {/* Camera controls */}
      <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
        <Button
          variant={isActive ? "outlined" : "contained"}
          color={isActive ? "error" : "primary"}
          startIcon={isActive ? <StopIcon /> : <CameraAltIcon />}
          onClick={isActive ? stopCamera : startCamera}
          sx={{ px: 4 }}
        >
          {isActive ? "Stop Camera" : "Start Camera"}
        </Button>
      </Box>
    </Box>
  );
}

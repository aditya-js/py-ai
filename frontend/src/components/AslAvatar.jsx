// frontend/src/components/ASLAvatar.jsx
import { useEffect, useRef, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Chip,
  Paper,
  LinearProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import ReplayIcon from "@mui/icons-material/Replay";
import { ASL_LANDMARKS, CONNECTIONS } from "../data/AslLandmarks";

const LETTER_DURATION_MS = 800; // how long each letter is held
const TRANSITION_FRAMES = 12; // frames to interpolate between letters
const PAUSE_DURATION_MS = 400; // pause duration for "_" word separator

export default function ASLAvatar({ letters = [] }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const currentLetterRef = useRef("");

  // ── Draw hand landmarks on canvas ────────────────────────

  const drawHand = useCallback((ctx, landmarks, width, height, alpha = 1) => {
    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = "#0D0D14";
    ctx.fillRect(0, 0, width, height);

    if (!landmarks || landmarks.length === 0) return;

    ctx.globalAlpha = alpha;

    // Draw connections (skeleton)
    ctx.strokeStyle = "rgba(108, 99, 255, 0.85)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    CONNECTIONS.forEach(([a, b]) => {
      const pA = landmarks[a];
      const pB = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(pA.x * width, pA.y * height);
      ctx.lineTo(pB.x * width, pB.y * height);
      ctx.stroke();
    });

    // Draw joints
    landmarks.forEach((lm, i) => {
      const x = lm.x * width;
      const y = lm.y * height;
      const isTip = [4, 8, 12, 16, 20].includes(i);
      const isWrist = i === 0;

      ctx.beginPath();
      ctx.arc(x, y, isWrist ? 8 : isTip ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = isWrist
        ? "rgba(255,255,255,0.9)"
        : isTip
        ? "rgba(0, 191, 166, 1)"
        : "rgba(180, 180, 255, 0.9)";
      ctx.fill();

      // Outer ring on tips
      if (isTip) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0, 191, 166, 0.4)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    ctx.globalAlpha = 1;
  }, []);

  // ── Interpolate between two landmark sets ─────────────────
  // Creates smooth transition instead of jumping between poses

  const interpolate = useCallback((fromLandmarks, toLandmarks, t) => {
    return fromLandmarks.map((from, i) => ({
      x: from.x + (toLandmarks[i].x - from.x) * t,
      y: from.y + (toLandmarks[i].y - from.y) * t,
    }));
  }, []);

  // ── Letter label overlay ──────────────────────────────────

  const drawLetterLabel = useCallback((ctx, letter, width, height) => {
    if (!letter || letter === "_") return;

    // pill background
    const text = letter;
    ctx.font = "bold 48px DM Sans, sans-serif";
    const metrics = ctx.measureText(text);
    const padX = 20,
      padY = 12;
    const boxW = metrics.width + padX * 2;
    const boxH = 66;
    const boxX = width / 2 - boxW / 2;
    const boxY = 14;

    ctx.fillStyle = "rgba(108, 99, 255, 0.85)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 12);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, boxY + boxH / 2);

    // reset
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }, []);

  // ── Main animation loop ───────────────────────────────────

  const animate = useCallback(async () => {
    if (!canvasRef.current || letters.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    setIsPlaying(true);
    setIsDone(false);

    for (let i = 0; i < letters.length; i++) {
      const letter = letters[i];
      setCurrentIndex(i);
      currentLetterRef.current = letter;

      // Word pause
      if (letter === "_") {
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = "#0D0D14";
        ctx.fillRect(0, 0, W, H);
        await sleep(PAUSE_DURATION_MS);
        continue;
      }

      const toLandmarks = ASL_LANDMARKS[letter] || ASL_LANDMARKS["A"];
      const fromLandmarks =
        i > 0 && letters[i - 1] !== "_"
          ? ASL_LANDMARKS[letters[i - 1]] || toLandmarks
          : toLandmarks;

      // Transition animation
      for (let f = 0; f <= TRANSITION_FRAMES; f++) {
        const t = f / TRANSITION_FRAMES;
        const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease in-out
        const interpolated = interpolate(fromLandmarks, toLandmarks, eased);

        drawHand(ctx, interpolated, W, H);
        drawLetterLabel(ctx, letter, W, H);

        await sleep(16); // ~60fps during transition
      }

      // Hold the letter pose
      drawHand(ctx, toLandmarks, W, H);
      drawLetterLabel(ctx, letter, W, H);
      await sleep(LETTER_DURATION_MS);
    }

    setIsPlaying(false);
    setIsDone(true);
    setCurrentIndex(-1);
  }, [letters, drawHand, interpolate, drawLetterLabel]);

  // ── Controls ──────────────────────────────────────────────

  const handlePlay = () => {
    setIsDone(false);
    animate();
  };

  const handleReplay = () => {
    setIsDone(false);
    animate();
  };

  // Auto-play when new letters arrive
  useEffect(() => {
    if (letters.length > 0) {
      animate();
    }
  }, [letters]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // ── Render ────────────────────────────────────────────────

  const displayLetters = letters.filter((l) => l !== "_");

  return (
    <Box>
      <Paper
        elevation={0}
        sx={{
          overflow: "hidden",
          border: "1px solid",
          borderColor: isPlaying
            ? "rgba(108, 99, 255, 0.5)"
            : "rgba(255,255,255,0.08)",
          borderRadius: 3,
          transition: "border-color 0.3s ease",
        }}
      >
        {/* Canvas */}
        <Box sx={{ position: "relative", bgcolor: "#0D0D14" }}>
          <canvas
            ref={canvasRef}
            width={400}
            height={320}
            style={{ width: "100%", display: "block" }}
          />

          {/* Empty state */}
          {letters.length === 0 && (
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
              <Typography fontSize={40}>🤟</Typography>
              <Typography variant="caption" color="text.secondary">
                Speak something to see ASL signs
              </Typography>
            </Box>
          )}
        </Box>

        {/* Progress bar */}
        {isPlaying && (
          <LinearProgress
            variant="determinate"
            value={
              currentIndex >= 0 ? (currentIndex / letters.length) * 100 : 0
            }
            sx={{
              height: 3,
              bgcolor: "rgba(255,255,255,0.06)",
              "& .MuiLinearProgress-bar": {
                bgcolor: "primary.main",
              },
            }}
          />
        )}

        {/* Controls bar */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {/* Current letter indicator */}
          <Box
            sx={{
              display: "flex",
              gap: 0.5,
              flexWrap: "wrap",
              maxWidth: "70%",
            }}
          >
            {displayLetters.map((l, i) => (
              <Chip
                key={i}
                label={l}
                size="small"
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  bgcolor:
                    i === currentIndex
                      ? "primary.main"
                      : "rgba(255,255,255,0.06)",
                  color: i === currentIndex ? "white" : "text.secondary",
                  transition: "all 0.2s ease",
                  transform: i === currentIndex ? "scale(1.15)" : "scale(1)",
                }}
              />
            ))}
          </Box>

          {/* Play controls */}
          <Box sx={{ display: "flex", gap: 0.5 }}>
            {isDone && (
              <Tooltip title="Replay">
                <IconButton
                  size="small"
                  onClick={handleReplay}
                  sx={{ color: "primary.main" }}
                >
                  <ReplayIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {!isPlaying && !isDone && letters.length > 0 && (
              <Tooltip title="Play">
                <IconButton
                  size="small"
                  onClick={handlePlay}
                  sx={{ color: "primary.main" }}
                >
                  <PlayArrowIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {isPlaying && (
              <Chip
                label="Signing..."
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontSize: "0.65rem" }}
              />
            )}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

// Utility — promise-based sleep for async animation loop
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

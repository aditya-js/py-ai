// frontend/src/components/AudioPlayer.jsx
import { useState, useRef, useEffect } from "react";
import {
  Box,
  IconButton,
  Typography,
  LinearProgress,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from "@mui/material";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import StopCircleIcon from "@mui/icons-material/StopCircle";
import ReplayIcon from "@mui/icons-material/Replay";
import axios from "axios";

const API_URL = "http://localhost:8000";

// Available voices with descriptions
const VOICES = [
  { value: "nova", label: "Nova", desc: "Friendly, clear" },
  { value: "alloy", label: "Alloy", desc: "Neutral, balanced" },
  { value: "echo", label: "Echo", desc: "Male, confident" },
  { value: "fable", label: "Fable", desc: "Warm, expressive" },
  { value: "onyx", label: "Onyx", desc: "Deep, authoritative" },
  { value: "shimmer", label: "Shimmer", desc: "Soft, gentle" },
];

export default function AudioPlayer({ transcript }) {
  const [status, setStatus] = useState("idle");
  // idle | loading | playing | stopped | error

  const [voice, setVoice] = useState("nova");
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null); // holds the Audio instance
  const audioUrlRef = useRef(null); // holds blob URL for cleanup

  // Auto-speak when new transcript arrives
  useEffect(() => {
    if (transcript) {
      speak(transcript);
    }
    // Cleanup audio on unmount
    return () => stopAudio();
  }, [transcript]);

  const speak = async (text) => {
    stopAudio(); // stop any existing playback first
    setStatus("loading");
    setProgress(0);

    try {
      // axios arraybuffer — tells axios to treat response as binary
      const response = await axios.post(
        `${API_URL}/speak`,
        { text, voice },
        { responseType: "arraybuffer" } // ← critical for audio bytes
      );

      // Convert binary response → Blob → URL the browser can play
      const audioBlob = new Blob([response.data], { type: "audio/mpeg" });
      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      // Create native Audio element and play
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      // Track playback progress
      audio.ontimeupdate = () => {
        if (audio.duration) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      audio.onplay = () => setStatus("playing");
      audio.onended = () => {
        setStatus("stopped");
        setProgress(100);
      };
      audio.onerror = () => setStatus("error");

      await audio.play();
    } catch (err) {
      console.error("TTS failed:", err);
      setStatus("error");
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    // Revoke blob URL to free memory
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setStatus("idle");
    setProgress(0);
  };

  const replay = () => {
    if (transcript) speak(transcript);
  };

  if (!transcript) return null;

  const isPlaying = status === "playing";
  const isLoading = status === "loading";

  return (
    <Box
      sx={{
        mt: 2,
        p: 2.5,
        bgcolor: "rgba(108, 99, 255, 0.08)",
        border: "1px solid",
        borderColor: "rgba(108, 99, 255, 0.25)",
        borderRadius: 3,
      }}
    >
      {/* Header row */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <VolumeUpIcon sx={{ fontSize: 16, color: "primary.light" }} />
          <Typography
            variant="caption"
            color="primary.light"
            fontWeight={600}
            letterSpacing={1}
          >
            AI VOICE
          </Typography>
        </Box>

        {/* Status chip */}
        <Chip
          label={
            isLoading
              ? "Generating..."
              : isPlaying
              ? "Speaking"
              : status === "stopped"
              ? "Done"
              : status === "error"
              ? "Error"
              : "Ready"
          }
          size="small"
          color={
            isPlaying
              ? "primary"
              : status === "error"
              ? "error"
              : status === "stopped"
              ? "success"
              : "default"
          }
          variant="outlined"
          sx={{ fontSize: "0.65rem" }}
        />
      </Box>

      {/* Progress bar */}
      <LinearProgress
        variant={isLoading ? "indeterminate" : "determinate"}
        value={progress}
        sx={{
          mb: 2,
          height: 3,
          borderRadius: 2,
          bgcolor: "rgba(255,255,255,0.08)",
          "& .MuiLinearProgress-bar": {
            bgcolor: isPlaying ? "primary.main" : "success.main",
            borderRadius: 2,
          },
        }}
      />

      {/* Controls row */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {/* Play/Stop button */}
        <Tooltip title={isPlaying ? "Stop" : "Play"}>
          <IconButton
            onClick={isPlaying ? stopAudio : replay}
            disabled={isLoading}
            size="small"
            sx={{
              bgcolor: isPlaying ? "error.main" : "primary.main",
              color: "white",
              width: 36,
              height: 36,
              "&:hover": {
                bgcolor: isPlaying ? "error.dark" : "primary.dark",
              },
              "&:disabled": {
                bgcolor: "action.disabledBackground",
              },
            }}
          >
            {isPlaying ? (
              <StopCircleIcon fontSize="small" />
            ) : (
              <ReplayIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>

        {/* Voice selector */}
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <Select
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            disabled={isLoading || isPlaying}
            sx={{
              fontSize: "0.8rem",
              color: "text.secondary",
              ".MuiOutlinedInput-notchedOutline": {
                borderColor: "rgba(255,255,255,0.12)",
              },
            }}
          >
            {VOICES.map((v) => (
              <MenuItem key={v.value} value={v.value}>
                <Box>
                  <Typography variant="caption" fontWeight={600}>
                    {v.label}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ ml: 1 }}
                  >
                    {v.desc}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Waveform animation — visible only while playing */}
        {isPlaying && (
          <Box
            sx={{ display: "flex", alignItems: "center", gap: "3px", ml: 1 }}
          >
            {[1, 2, 3, 4, 3].map((h, i) => (
              <Box
                key={i}
                sx={{
                  width: 3,
                  borderRadius: 1,
                  bgcolor: "primary.light",
                  animation: "wave 0.8s ease-in-out infinite",
                  animationDelay: `${i * 0.1}s`,
                  height: `${h * 5}px`,
                  "@keyframes wave": {
                    "0%, 100%": { transform: "scaleY(1)" },
                    "50%": { transform: "scaleY(2.5)" },
                  },
                }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

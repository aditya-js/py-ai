// frontend/src/components/VoiceRecorder.jsx
import { useState, useRef } from "react";
import {
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Chip,
  Tooltip,
} from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import StopIcon from "@mui/icons-material/Stop";
import axios from "axios";

const API_URL = "http://localhost:8000/api";

// Status config — drives UI declaratively, one place to update
const STATUS = {
  idle: { label: "Hold to speak", color: "default", icon: null },
  recording: { label: "Recording...", color: "error", icon: null },
  processing: { label: "Transcribing...", color: "warning", icon: null },
  done: { label: "Done!", color: "success", icon: null },
  error: { label: "Error — retry", color: "error", icon: null },
};

export default function VoiceRecorder({ onTranscript }) {
  const [status, setStatus] = useState("idle");
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const isRecording = status === "recording";
  const isProcessing = status === "processing";

  const startRecording = async () => {
    if (isProcessing) return; // ignore if busy

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        audioChunksRef.current = [];
        stream.getTracks().forEach((t) => t.stop());
        await sendToBackend(blob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setStatus("recording");
    } catch {
      setStatus("error");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setStatus("processing");
    }
  };

  const sendToBackend = async (blob) => {
    try {
      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");

      const { data } = await axios.post(`${API_URL}/transcribe`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setStatus("done");
      onTranscript(data.data.transcript);
      setTimeout(() => setStatus("idle"), 2000); // reset after 2s
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  const currentStatus = STATUS[status];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
      }}
    >
      {/* Status chip */}
      <Chip
        label={currentStatus.label}
        color={currentStatus.color}
        variant="outlined"
        size="small"
      />

      {/* Mic button with ripple ring when recording */}
      <Tooltip title={isRecording ? "Release to transcribe" : "Hold to record"}>
        <Box sx={{ position: "relative", display: "inline-flex" }}>
          {/* Pulsing ring — only visible while recording */}
          {isRecording && (
            <CircularProgress
              size={88}
              thickness={2}
              sx={{
                color: "error.main",
                position: "absolute",
                top: -8,
                left: -8,
                animation: "pulse 1s ease-in-out infinite",
                "@keyframes pulse": {
                  "0%, 100%": { opacity: 1 },
                  "50%": { opacity: 0.4 },
                },
              }}
            />
          )}

          {/* Spinner while processing */}
          {isProcessing && (
            <CircularProgress
              size={88}
              thickness={2}
              sx={{
                color: "primary.main",
                position: "absolute",
                top: -8,
                left: -8,
              }}
            />
          )}

          <IconButton
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            disabled={isProcessing}
            sx={{
              width: 72,
              height: 72,
              bgcolor: isRecording ? "error.main" : "primary.main",
              color: "white",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: isRecording ? "error.dark" : "primary.dark",
                transform: "scale(1.05)",
              },
              "&:disabled": {
                bgcolor: "action.disabledBackground",
              },
            }}
          >
            {isRecording ? (
              <StopIcon sx={{ fontSize: 32 }} />
            ) : (
              <MicIcon sx={{ fontSize: 32 }} />
            )}
          </IconButton>
        </Box>
      </Tooltip>

      <Typography variant="caption" color="text.secondary">
        {isRecording ? "Release to send" : "Hold the button and speak"}
      </Typography>
    </Box>
  );
}

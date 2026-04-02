// frontend/src/App.jsx
import { useState } from "react";
import {
  Container,
  Box,
  Typography,
  Paper,
  Divider,
  Stack,
  Tab,
  Tabs,
} from "@mui/material";
import SignLanguageIcon from "@mui/icons-material/SignLanguage";
import MicIcon from "@mui/icons-material/Mic";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import VoiceRecorder from "./components/VoiceRecorder";
import TranscriptDisplay from "./components/TranscriptionDisplay";
//import AudioPlayer from "./components/AudioPlayer"
import SignCamera from "./components/SignCamera";

export default function App() {
  const [transcript, setTranscript] = useState("");
  const [landmarks, setLandmarks] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  // Tab 0 = Voice → ASL
  // Tab 1 = ASL → Voice  (camera mode)

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 6 }}>
      <Container maxWidth="sm">
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 5 }}>
          <SignLanguageIcon
            sx={{ fontSize: 48, color: "primary.main", mb: 1 }}
          />
          <Typography variant="h4" fontWeight={700}>
            ASL Interpreter
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            Voice ↔ Sign Language — powered by AI
          </Typography>
        </Box>

        {/* Mode tabs */}
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="fullWidth"
          sx={{
            mb: 3,
            bgcolor: "background.paper",
            borderRadius: 3,
            p: 0.5,
            "& .MuiTab-root": {
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              minHeight: 44,
            },
            "& .Mui-selected": {
              bgcolor: "primary.main",
              color: "white !important",
            },
            "& .MuiTabs-indicator": { display: "none" },
          }}
        >
          <Tab icon={<MicIcon />} iconPosition="start" label="Voice → ASL" />
          <Tab
            icon={<CameraAltIcon />}
            iconPosition="start"
            label="ASL → Voice"
          />
        </Tabs>

        {/* Card */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            bgcolor: "background.paper",
            border: "1px solid rgba(108, 99, 255, 0.2)",
            borderRadius: 4,
          }}
        >
          {/* Tab 0 — Voice pipeline */}
          {activeTab === 0 && (
            <Stack spacing={3}>
              <VoiceRecorder onTranscript={setTranscript} />
              <TranscriptDisplay transcript={transcript} />
              {/* <AudioPlayer transcript={transcript} /> */}
            </Stack>
          )}

          {/* Tab 1 — Camera pipeline */}
          {activeTab === 1 && (
            <Stack spacing={3}>
              <SignCamera onLandmarks={setLandmarks} />

              {/* Show raw landmark count — placeholder until Step 5 */}
              {landmarks.length > 0 && (
                <Box
                  sx={{
                    p: 2,
                    bgcolor: "rgba(0,191,166,0.08)",
                    borderRadius: 2,
                    border: "1px solid rgba(0,191,166,0.2)",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="secondary.main"
                    fontWeight={600}
                  >
                    ✋ {landmarks.length} landmarks detected — sign
                    classification coming in Step 5
                  </Typography>
                </Box>
              )}
            </Stack>
          )}
        </Paper>
      </Container>
    </Box>
  );
}

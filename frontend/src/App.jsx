// frontend/src/App.jsx
import { useCallback, useState } from "react";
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
import SignResult from "./components/SignResult";
import LetterBuffer from "./components/LetterBuffer";
import { useSignBuffer } from "./hooks/useSignBuffer";
import ASLAvatar from "./components/AslAvatar";
import axios from "axios";
import AudioPlayer from "./components/AudioPlayer";

export default function App() {
  const [transcript, setTranscript] = useState("");
  const [landmarks, setLandmarks] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [signData, setSignData] = useState(null);
  const [sentences, setSentences] = useState([]); // conversation history
  const [ttsText, setTtsText] = useState("");
  const [aslLetters, setAslLetters] = useState([]);
  // Tab 0 = Voice → ASL
  // Tab 1 = ASL → Voice  (camera mode)

  const handleSentence = useCallback((sentence, letters) => {
    setSentences((prev) => [...prev, { sentence, letters }]);
    setTtsText(sentence); // triggers AudioPlayer to auto-speak
  }, []);

  const { buffer, isAssembling, addLetter, manualFlush, clearBuffer } =
    useSignBuffer({
      onSentence: handleSentence,
    });

  const handleSign = useCallback(
    (signResult) => {
      setSignData(signResult);
      addLetter(signResult.letter, signResult.confidence_pct);
    },
    [addLetter]
  );

  const handleTranscript = useCallback(async (text) => {
    setTranscript(text);

    if (!text.trim()) return;

    try {
      const res = await axios.post(`${API_URL}/asl-sequence`, {
        sentence: text,
      });
      setAslLetters(res.data.letters); // avatar auto-plays on new letters
    } catch (err) {
      console.error("ASL mapping failed:", err);
    }
  }, []);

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
              <VoiceRecorder onTranscript={handleTranscript} />
              <TranscriptDisplay transcript={transcript} />
              <ASLAvatar letters={aslLetters} />
              <AudioPlayer transcript={transcript} />
            </Stack>
          )}

          {/* Tab 1 — Camera pipeline */}
          {activeTab === 1 && (
            <Stack spacing={3}>
              <SignCamera
                onLandmarks={setLandmarks}
                onSign={handleSign} // ← new prop
              />
              <SignResult signData={signData} />
              <Divider sx={{ borderColor: "rgba(255,255,255,0.06)" }} />
              <LetterBuffer
                buffer={buffer}
                isAssembling={isAssembling}
                sentences={sentences}
                onFlush={manualFlush}
                onClear={clearBuffer}
              />
              {/* Speaks assembled sentence
              <AudioPlayer transcript={ttsText} /> */}
            </Stack>
          )}
        </Paper>
      </Container>
    </Box>
  );
}

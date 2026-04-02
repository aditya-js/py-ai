// frontend/src/components/TranscriptDisplay.jsx
import {
  Box,
  Typography,
  Paper,
  Fade,
  IconButton,
  Tooltip,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useState } from "react";

export default function TranscriptDisplay({ transcript }) {
  const [copied, setCopied] = useState(false);

  if (!transcript) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Fade in={!!transcript} timeout={400}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mt: 3,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "primary.dark",
          borderRadius: 3,
          position: "relative",
        }}
      >
        {/* Header row */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography
            variant="caption"
            color="primary.light"
            fontWeight={600}
            letterSpacing={1}
          >
            TRANSCRIPT
          </Typography>
          <Tooltip title={copied ? "Copied!" : "Copy"}>
            <IconButton
              size="small"
              onClick={handleCopy}
              sx={{ color: "text.secondary" }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Transcript text */}
        <Typography variant="body1" color="text.primary" lineHeight={1.7}>
          {transcript}
        </Typography>
      </Paper>
    </Fade>
  );
}

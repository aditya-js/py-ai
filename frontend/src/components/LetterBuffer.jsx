// frontend/src/components/LetterBuffer.jsx
import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Fade,
  CircularProgress,
  Paper,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FlashOnIcon from "@mui/icons-material/FlashOn";

export default function LetterBuffer({
  buffer,
  isAssembling,
  sentences,
  onFlush,
  onClear,
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Live letter buffer */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor:
            buffer.length > 0
              ? "rgba(108, 99, 255, 0.4)"
              : "rgba(255,255,255,0.06)",
          borderRadius: 3,
          minHeight: 80,
          transition: "border-color 0.3s ease",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FlashOnIcon sx={{ fontSize: 14, color: "primary.light" }} />
            <Typography
              variant="caption"
              color="primary.light"
              fontWeight={600}
              letterSpacing={1}
            >
              LETTER BUFFER
            </Typography>
            {buffer.length > 0 && (
              <Chip
                label={buffer.length}
                size="small"
                color="primary"
                sx={{ height: 18, fontSize: "0.6rem" }}
              />
            )}
          </Box>

          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Tooltip title="Assemble now">
              <span>
                <IconButton
                  size="small"
                  onClick={onFlush}
                  //disabled={buffer.length === 0 || isAssembling}
                  sx={{ color: "primary.main" }}
                >
                  <CheckCircleIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Clear buffer">
              <span>
                <IconButton
                  size="small"
                  onClick={onClear}
                  disabled={buffer.length === 0}
                  sx={{ color: "text.secondary" }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Box>

        {/* Letter chips */}
        {buffer.length > 0 ? (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {buffer.map((letter, i) => (
              <Fade in key={i} timeout={200}>
                <Chip
                  label={letter}
                  size="small"
                  sx={{
                    bgcolor: "primary.main",
                    color: "white",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    width: 34,
                    height: 34,
                    borderRadius: 1.5,
                    opacity: 0.7 + (i / buffer.length) * 0.3,
                  }}
                />
              </Fade>
            ))}
            {isAssembling && (
              <CircularProgress
                size={28}
                thickness={4}
                sx={{ color: "secondary.main" }}
              />
            )}
          </Box>
        ) : (
          <Typography variant="caption" color="text.secondary">
            {isAssembling
              ? "Gemini is assembling sentence..."
              : "Start signing — letters appear here"}
          </Typography>
        )}
      </Paper>

      {/* Conversation history */}
      {sentences.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            bgcolor: "background.paper",
            border: "1px solid rgba(0, 191, 166, 0.2)",
            borderRadius: 3,
            maxHeight: 200,
            overflowY: "auto",
          }}
        >
          <Typography
            variant="caption"
            color="secondary.main"
            fontWeight={600}
            letterSpacing={1}
            display="block"
            mb={1.5}
          >
            ASSEMBLED SENTENCES
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {sentences.map((item, i) => (
              <Box key={i}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                >
                  [{item.letters.join(" ")}]
                </Typography>
                <Typography
                  variant="body2"
                  color="text.primary"
                  fontWeight={500}
                >
                  → {item.sentence}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  );
}

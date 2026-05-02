// frontend/src/components/SignResult.jsx
import {
  Box,
  Typography,
  Paper,
  Fade,
  LinearProgress,
  Chip,
} from "@mui/material";

export default function SignResult({ signData }) {
  if (!signData) return null;

  const { letter, confidence_pct, top3 } = signData;

  return (
    <Fade in={!!signData} timeout={300}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "rgba(108, 99, 255, 0.25)",
          borderRadius: 3,
        }}
      >
        {/* Header */}
        <Typography
          variant="caption"
          color="primary.light"
          fontWeight={600}
          letterSpacing={1}
          display="block"
          mb={2}
        >
          DETECTED SIGN
        </Typography>

        {/* Big letter display */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 3 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              bgcolor: "primary.main",
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography variant="h3" fontWeight={700} color="white">
              {letter}
            </Typography>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}
            >
              <Typography variant="body2" color="text.secondary">
                Confidence
              </Typography>
              <Typography
                variant="body2"
                fontWeight={600}
                color="primary.light"
              >
                {confidence_pct}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={confidence_pct}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,0.08)",
                "& .MuiLinearProgress-bar": {
                  bgcolor:
                    confidence_pct > 80
                      ? "success.main"
                      : confidence_pct > 50
                      ? "warning.main"
                      : "error.main",
                  borderRadius: 3,
                },
              }}
            />
          </Box>
        </Box>

        {/* Top 3 alternatives */}
        <Box>
          <Typography
            variant="caption"
            color="text.secondary"
            mb={1}
            display="block"
          >
            Top alternatives
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            {top3.map((p, i) => (
              <Chip
                key={p.letter}
                label={`${p.letter} · ${p.confidence_pct}%`}
                size="small"
                variant={i === 0 ? "filled" : "outlined"}
                color={i === 0 ? "primary" : "default"}
                sx={{ fontSize: "0.7rem" }}
              />
            ))}
          </Box>
        </Box>
      </Paper>
    </Fade>
  );
}

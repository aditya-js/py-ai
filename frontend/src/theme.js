// frontend/src/theme.js
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#6C63FF", // purple — ASL/accessibility feel
      light: "#9D97FF",
      dark: "#3D35CC",
    },
    secondary: {
      main: "#00BFA6", // teal accent
    },
    background: {
      default: "#0A0A0F", // near black
      paper: "#13131A", // slightly lighter card bg
    },
    error: {
      main: "#FF5370",
    },
    success: {
      main: "#00BFA6",
    },
    text: {
      primary: "#EAEAEA",
      secondary: "#888899",
    },
  },
  typography: {
    fontFamily: "'DM Sans', sans-serif",
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none", // no ALL CAPS buttons
          fontWeight: 600,
          fontSize: "1rem",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none", // MUI adds gradient by default — remove it
        },
      },
    },
  },
});

export default theme;

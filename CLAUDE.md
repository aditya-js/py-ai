# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Commands

### Building and Running
- To **build** the project: `npm run build`
- To **lint** the code: `npm run lint`
- To **run tests**: `npm test`
- To **run a single test file**: `npm test path/to/test_file.js`

### Starting the Development Server
- To **start** the development server: `npm start`

## High-Level Code Architecture and Structure

### Frontend
- The frontend is built using React and Material-UI. The main entry point is located in `frontend/src/App.jsx`, where the application structure starts to unfold. Components are organized within the `frontend/src/components/` directory.

    - **SignCamera.jsx**: Handles the camera feed for capturing hand signs. It integrates with MediaPipe for landmark detection using APIs hosted on the backend.
   
    - **theme.js**: Defines the overall theme of the application, including color palettes and typography settings.

### Backend
- The backend consists of RESTful APIs that process the video frames from the frontend for detecting and classifying sign language gestures.

    - **API URL**: The frontend connects to the backend at `http://localhost:8000/api`, where it sends video frames for processing.

### Key Functionalities
- **Hand Detection and Gesture Recognition**: The `SignCamera` component captures video frames, processes them to detect hand landmarks, and sends this data to the backend for classification.

### External Libraries
- The application uses `axios` for making HTTP requests and `@mui/material` for UI components.

### Development Observations
- The application emphasizes real-time processing with frame capture at intervals. This aspect is critical for accurately recognizing hand gestures in a sign language context.

### Configuration Files
- If applicable, include any specific rules found in `.cursor/rules/` or `.github/copilot-instructions.md` that guide coding practices or collaboration.

## Additional Information
No README.md exists, and the corresponding cursor and copilot rules could not be retrieved due to directory issues.

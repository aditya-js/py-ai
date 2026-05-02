// frontend/src/hooks/useSignBuffer.js
import { useState, useRef, useCallback, useEffect } from "react";
import axios from "axios";
import { API_URL } from "../constants";

const CONFIG = {
  PAUSE_MS: 2000, // flush after 2s of no new letters
  MIN_CONFIDENCE: 55, // ignore predictions below 55%
  SAME_LETTER_DELAY: 800, // min ms between adding same letter again
  MAX_BUFFER: 20, // auto-flush if buffer hits this length
};

export function useSignBuffer({ onSentence, onBufferChange }) {
  const [buffer, setBuffer] = useState([]);
  const [isAssembling, setIsAssembling] = useState(false);
  const [lastSentence, setLastSentence] = useState("");

  const pauseTimerRef = useRef(null);
  const lastLetterRef = useRef(null);
  const lastLetterTimeRef = useRef(0);
  const bufferRef = useRef([]); // ref mirror — safe to use inside callbacks

  // ── Add letter ────────────────────────────────────────────

  const addLetter = useCallback((letter, confidence) => {
    if (confidence < CONFIG.MIN_CONFIDENCE) return;

    const now = Date.now();
    const isSameLetter = letter === lastLetterRef.current;
    const timeSinceLast = now - lastLetterTimeRef.current;

    // Debounce — ignore same letter held too long
    if (isSameLetter && timeSinceLast < CONFIG.SAME_LETTER_DELAY) return;

    lastLetterRef.current = letter;
    lastLetterTimeRef.current = now;

    const newBuffer = [...bufferRef.current, letter];
    bufferRef.current = newBuffer;
    setBuffer(newBuffer);
    onBufferChange?.(newBuffer);

    // Reset pause timer
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => {
      flushBuffer();
    }, CONFIG.PAUSE_MS);

    // Auto flush at max length
    if (newBuffer.length >= CONFIG.MAX_BUFFER) {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      flushBuffer();
    }
  }, []);

  // ── Flush → POST /assemble ────────────────────────────────

  const flushBuffer = useCallback(async () => {
    const currentBuffer = bufferRef.current;
    if (currentBuffer.length === 0) return;

    // Clear immediately — don't wait for API response
    bufferRef.current = [];
    setBuffer([]);
    onBufferChange?.([]);
    setIsAssembling(true);

    try {
      const response = await axios.post(`${API_URL}/assemble`, {
        letters: currentBuffer,
        context: lastSentence, // Gemini uses this for conversation context
      });

      const sentence = response.data.sentence;
      setLastSentence(sentence);
      onSentence?.(sentence, currentBuffer);
    } catch (err) {
      console.error("Assembly failed:", err);
    } finally {
      setIsAssembling(false);
    }
  }, [lastSentence]);

  // ── Manual flush (user presses done) ─────────────────────

  const manualFlush = useCallback(() => {
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    flushBuffer();
  }, [flushBuffer]);

  // ── Clear without assembling ──────────────────────────────

  const clearBuffer = useCallback(() => {
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    bufferRef.current = [];
    setBuffer([]);
    onBufferChange?.([]);
  }, []);

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    };
  }, []);

  return {
    buffer,
    isAssembling,
    lastSentence,
    addLetter,
    manualFlush,
    clearBuffer,
  };
}

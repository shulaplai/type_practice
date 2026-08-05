import { useState, useCallback, useEffect, useRef } from 'react';
import {
  loadVoices,
  getCantoneseVoice,
  speak as speakText,
  stop as stopSpeech,
} from '../utils/speech.js';

/**
 * Hook that wraps the browser Web Speech API for Cantonese TTS.
 *
 * Returns:
 *  - speak(text, { rate })  — speak text; false when unsupported
 *  - stop()                 — cancel any ongoing speech
 *  - isSpeaking             — best-effort "currently speaking" flag
 *  - supported              — whether speechSynthesis exists at all
 *  - ready                  — whether the voice list has loaded
 *
 * Always cancels speech on unmount.
 */
export default function useCantoneseSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState([]);
  const [ready, setReady] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Keep the latest voice list in a ref so late-loading voices are used by
  // subsequent speak() calls even before React state settles.
  const voicesRef = useRef([]);

  const stop = useCallback(() => {
    stopSpeech();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (text, opts = {}) => {
      if (!supported) return false;
      const voice = opts.voice || getCantoneseVoice(voicesRef.current) || getCantoneseVoice(voices);
      setIsSpeaking(true);
      return speakText(text, { ...opts, voice, onEnd: () => setIsSpeaking(false) });
    },
    [supported, voices]
  );

  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    loadVoices().then((v) => {
      if (cancelled) return;
      voicesRef.current = v;
      setVoices(v);
      setReady(true);
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [supported, stop]);

  return { speak, stop, isSpeaking, supported, ready };
}

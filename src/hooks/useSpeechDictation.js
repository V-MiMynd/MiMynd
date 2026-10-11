import { useState, useEffect, useRef, useCallback } from 'react';

// Live speech-to-text via the browser's Web Speech API. No audio is recorded
// or uploaded; recognition happens entirely in the browser. Returns helpers
// to start/stop and appends recognized text to the provided setter.
//
// Browser support varies (Chrome/Edge work well; Safari is partial; Firefox
// has none). `supported` tells the caller whether to show the control at all.
export function useSpeechDictation({ onText, lang } = {}) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const onTextRef = useRef(onText);

  // Keep the latest text handler without recreating the recognition object.
  useEffect(() => { onTextRef.current = onText; }, [onText]);

  const supported =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!supported) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang || 'en-US';

    recognition.onresult = (event) => {
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalChunk += transcript;
      }
      if (finalChunk && onTextRef.current) {
        onTextRef.current(finalChunk);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('microphone');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setError('generic');
      }
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    return () => {
      try { recognition.abort(); } catch {}
      recognitionRef.current = null;
    };
  }, [supported, lang]);

  const start = useCallback(() => {
    if (!recognitionRef.current) return;
    setError(null);
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch {
      // start() throws if already started; ignore.
    }
  }, []);

  const stop = useCallback(() => {
    if (!recognitionRef.current) return;
    try { recognitionRef.current.stop(); } catch {}
    setListening(false);
  }, []);

  return { listening, error, supported, start, stop };
}
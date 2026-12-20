import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e?: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useSpeech(speechRate = 1.0) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  const sttSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition,
    );
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopListening = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      // Ignore
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (onTranscript: (finalText: string) => void) => {
      setSpeechError(null);
      if (!sttSupported) {
        setSpeechError('Voice input is not supported in this browser — please type your response.');
        return false;
      }

      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };
      const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!SR) return false;

      try {
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        rec.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript + ' ';
          }
          const clean = transcript.trim();
          setInterimTranscript(clean);
          onTranscript(clean);
        };
        rec.onerror = (ev) => {
          setIsListening(false);
          if (ev?.error === 'not-allowed') {
            setSpeechError('Microphone permission denied — you can continue typing.');
          } else {
            setSpeechError('Voice capture stopped — please try again or type.');
          }
        };
        rec.onend = () => setIsListening(false);
        rec.start();
        recRef.current = rec;
        setIsListening(true);
        return true;
      } catch {
        setIsListening(false);
        setSpeechError('Could not start microphone — text-only mode active.');
        return false;
      }
    },
    [sttSupported],
  );

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
    setIsSpeaking(false);
  }, [ttsSupported]);

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!ttsSupported || !text.trim()) {
        onEnd?.();
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = speechRate;
        utter.pitch = 1.04;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => {
          setIsSpeaking(false);
          onEnd?.();
        };
        utter.onerror = () => {
          setIsSpeaking(false);
          onEnd?.();
        };
        window.speechSynthesis.speak(utter);
      } catch {
        setIsSpeaking(false);
        onEnd?.();
      }
    },
    [ttsSupported, speechRate],
  );

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    sttSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    setInterimTranscript,
    speechError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}

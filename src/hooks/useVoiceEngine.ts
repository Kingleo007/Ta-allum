"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export type VoiceState = "idle" | "listening" | "speaking" | "thinking";

interface UseVoiceEngineOptions {
  recognitionLang: "en-IN" | "hi-IN";
  speechRate: number;
  sessionApiKey?: string;
  isOffline?: boolean;
  pauseToleranceMs?: number;
  onFinalTranscript: (transcript: string) => void;
}

export function useVoiceEngine({
  recognitionLang,
  speechRate,
  sessionApiKey = "",
  isOffline = false,
  pauseToleranceMs = 2400,
  onFinalTranscript,
}: UseVoiceEngineOptions) {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(0);
  const [playbackProgress, setPlaybackProgress] = useState(1); // 0 -> 1 drives live captions!
  const [sttSupported, setSttSupported] = useState(true);
  const [ttsSupported, setTtsSupported] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState("Dai (Gemini 3.8 Orus)");
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accumulatedRef = useRef<string>("");
  const deliveredRef = useRef<boolean>(false);
  const onFinalRef = useRef(onFinalTranscript);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentAudioUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const captionRafRef = useRef<number | null>(null);
  const speakSeqRef = useRef<number>(0);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSttSupported(Boolean(SpeechRec));
    setTtsSupported(true);

    if ("speechSynthesis" in window) {
      const updateVoices = () => {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) setAvailableVoices(list);
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const startAudioMeter = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length / 255;
        setAudioLevel(Math.min(1, avg * 2.4));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Optional meter
    }
  }, []);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopCaptionSync = useCallback(() => {
    if (captionRafRef.current !== null) {
      cancelAnimationFrame(captionRafRef.current);
      captionRafRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    stopAudioMeter();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  }, [clearSilenceTimer, stopAudioMeter]);

  const stopSpeaking = useCallback(() => {
    speakSeqRef.current += 1;
    stopCaptionSync();
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current.src = "";
      } catch {
        // ignore
      }
      currentAudioRef.current = null;
    }
    if (currentAudioUrlRef.current) {
      URL.revokeObjectURL(currentAudioUrlRef.current);
      currentAudioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaybackProgress(1);
    setVoiceState((prev) => (prev === "speaking" || prev === "thinking" ? "idle" : prev));
  }, [stopCaptionSync]);

  const startListening = useCallback(() => {
    if (typeof window === "undefined") return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicError(
        "Voice recognition works best in Google Chrome or Edge. You can still type in Chat!"
      );
      return;
    }

    stopSpeaking();
    stopListening();
    setMicError(null);
    setInterimTranscript("");
    accumulatedRef.current = "";
    deliveredRef.current = false;

    const recognition = new SpeechRec();
    recognition.lang = recognitionLang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    const finalizeAndDeliver = () => {
      clearSilenceTimer();
      const text = accumulatedRef.current.trim();
      if (!deliveredRef.current) {
        deliveredRef.current = true;
        try {
          recognition.stop();
        } catch {
          // ignore
        }
        stopAudioMeter();
        setInterimTranscript("");
        if (text) {
          setVoiceState("thinking");
          onFinalRef.current(text);
        } else {
          setVoiceState("idle");
        }
      }
    };

    recognition.onstart = () => {
      setVoiceState("listening");
      startAudioMeter();
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const phrase = res[0]?.transcript ?? "";
        if (res.isFinal) {
          finalChunk += `${phrase} `;
        } else {
          interimChunk += phrase;
        }
      }
      const combined = `${finalChunk}${interimChunk}`.trim();
      accumulatedRef.current = combined;
      setInterimTranscript(combined);

      clearSilenceTimer();
      silenceTimerRef.current = setTimeout(() => {
        finalizeAndDeliver();
      }, pauseToleranceMs);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicError(
          "Microphone permission blocked. Allow mic access in your browser address bar."
        );
      } else if (event.error === "no-speech") {
        setMicError("Koi awaaz nahi aayi — Dai ko tap karke aaram se bolo.");
      } else if (event.error !== "aborted") {
        setMicError(`Mic note: ${event.error}. Tap Dai to try again.`);
      }
      clearSilenceTimer();
      stopAudioMeter();
      setVoiceState("idle");
    };

    recognition.onend = () => {
      clearSilenceTimer();
      stopAudioMeter();
      const text = accumulatedRef.current.trim();
      if (!deliveredRef.current && text) {
        deliveredRef.current = true;
        setInterimTranscript("");
        setVoiceState("thinking");
        onFinalRef.current(text);
      } else if (!deliveredRef.current) {
        setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
      }
    };

    try {
      recognition.start();
    } catch {
      setMicError("Could not start microphone. Please tap again.");
      setVoiceState("idle");
    }
  }, [
    clearSilenceTimer,
    pauseToleranceMs,
    recognitionLang,
    startAudioMeter,
    stopAudioMeter,
    stopListening,
    stopSpeaking,
  ]);

  const speakOfflineBrowserFallback = useCallback(
    (
      text: string,
      options?: { rateOverride?: number; onStartAudio?: () => void; onDone?: () => void }
    ) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setPlaybackProgress(1);
        setVoiceState("idle");
        options?.onStartAudio?.();
        options?.onDone?.();
        return;
      }
      setActiveVoiceLabel("Offline Device Male Voice");
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);

      const malePreferred =
        availableVoices.find((v) => v.name.toLowerCase().includes("rishi")) ||
        availableVoices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
        availableVoices.find((v) => v.lang.toLowerCase().startsWith("en-in")) ||
        availableVoices[0];

      if (malePreferred) {
        utterance.voice = malePreferred;
        utterance.lang = malePreferred.lang;
      } else {
        utterance.lang = "en-IN";
      }
      utterance.rate = options?.rateOverride ?? speechRate;
      utterance.pitch = 0.92;

      utterance.onstart = () => {
        setVoiceState("speaking");
        setPlaybackProgress(1);
        options?.onStartAudio?.();
      };
      utterance.onend = () => {
        setPlaybackProgress(1);
        setVoiceState("idle");
        options?.onDone?.();
      };
      utterance.onerror = () => {
        setPlaybackProgress(1);
        setVoiceState("idle");
        options?.onDone?.();
      };

      setVoiceState("speaking");
      window.speechSynthesis.speak(utterance);
    },
    [availableVoices, speechRate]
  );

  /**
   * Voice-First playback: fetches Dai's single locked human male voice FIRST,
   * then fires onStartAudio + live playbackProgress (0 -> 1) so Hinglish captions
   * reveal smoothly as Dai speaks!
   */
  const speak = useCallback(
    async (
      text: string,
      options?: { rateOverride?: number; onStartAudio?: () => void; onDone?: () => void }
    ) => {
      stopListening();
      stopSpeaking();

      const seq = speakSeqRef.current;

      if (isOffline) {
        speakOfflineBrowserFallback(text, options);
        return;
      }

      setVoiceState("thinking");
      setPlaybackProgress(0);
      const controller = new AbortController();
      ttsAbortRef.current = controller;

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (sessionApiKey.trim()) {
          headers["x-gemini-key"] = sessionApiKey.trim();
        }

        const res = await fetch("/api/tts", {
          method: "POST",
          headers,
          signal: controller.signal,
          body: JSON.stringify({
            text,
            rate: options?.rateOverride ?? speechRate,
          }),
        });

        if (seq !== speakSeqRef.current) return;
        if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);

        const voiceHeader = res.headers.get("X-Taallum-Voice") || "Dai (Gemini 3.8 Orus)";
        setActiveVoiceLabel(voiceHeader);

        const blob = await res.blob();
        if (seq !== speakSeqRef.current) return;

        const url = URL.createObjectURL(blob);
        currentAudioUrlRef.current = url;

        const audio = new Audio(url);
        currentAudioRef.current = audio;

        const syncLoop = () => {
          if (seq !== speakSeqRef.current || !currentAudioRef.current) return;
          const dur = currentAudioRef.current.duration;
          const cur = currentAudioRef.current.currentTime;
          if (dur && Number.isFinite(dur) && dur > 0) {
            setPlaybackProgress(Math.min(1, cur / dur + 0.04));
          }
          captionRafRef.current = requestAnimationFrame(syncLoop);
        };

        audio.onplay = () => {
          if (seq !== speakSeqRef.current) return;
          setVoiceState("speaking");
          setPlaybackProgress(0.06);
          options?.onStartAudio?.();
          captionRafRef.current = requestAnimationFrame(syncLoop);
        };

        audio.onended = () => {
          stopCaptionSync();
          if (currentAudioUrlRef.current === url) {
            URL.revokeObjectURL(url);
            currentAudioUrlRef.current = null;
          }
          currentAudioRef.current = null;
          if (seq === speakSeqRef.current) {
            setPlaybackProgress(1);
            setVoiceState("idle");
            options?.onDone?.();
          }
        };

        audio.onerror = () => {
          stopCaptionSync();
          if (currentAudioUrlRef.current === url) {
            URL.revokeObjectURL(url);
            currentAudioUrlRef.current = null;
          }
          currentAudioRef.current = null;
          if (seq === speakSeqRef.current) {
            speakOfflineBrowserFallback(text, options);
          }
        };

        await audio.play();
      } catch (err) {
        if (seq !== speakSeqRef.current) return;
        if (err instanceof Error && err.name === "AbortError") return;
        speakOfflineBrowserFallback(text, options);
      }
    },
    [
      isOffline,
      sessionApiKey,
      speakOfflineBrowserFallback,
      speechRate,
      stopCaptionSync,
      stopListening,
      stopSpeaking,
    ]
  );

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    voiceState,
    setVoiceState,
    interimTranscript,
    audioLevel,
    playbackProgress,
    sttSupported,
    ttsSupported,
    micError,
    setMicError,
    activeVoiceLabel,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Headphones,
  MessageSquareText,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Volume2,
  Wifi,
  WifiOff,
  X,
  GraduationCap,
  BookMarked,
  SpellCheck,
} from "lucide-react";
import { DAILY_WORD_PACKS, GRAMMAR_TOPICS, SPEAKING_SCENARIOS } from "@/data/learningModes";
import { UBSE_CHAPTERS } from "@/data/ubseChapters";
import { useVoiceEngine } from "@/hooks/useVoiceEngine";
import { SessionUser } from "@/lib/auth";
import { buildWelcomeMessage, DIALECT_PACKS } from "@/lib/dialect";
import { runLocalTutor } from "@/lib/localTutor";
import { TeacherNote } from "@/lib/store";
import {
  ChatTurn,
  DialectMode,
  LearningMode,
  SessionPointer,
  TutorApiRequest,
  TutorApiResponse,
  WeakWordEntry,
} from "@/lib/types";
import {
  getDaysRemaining,
  loadDialectPreference,
  loadMasteredCount,
  loadSessionPointer,
  loadWeakWords,
  mergeWeakWordsUpdate,
  removeWeakWordManually,
  saveDialectPreference,
  saveSessionPointer,
  WEAK_WORD_MASTERY_TARGET,
} from "@/lib/weakWords";
import {
  CartoonWaveBars,
  HimalayanBackdrop,
  MtDaiMascot,
  PixelValleySplash,
  useIsDaytime,
} from "./CartoonArt";
import ProfileDrawer, { PublicProfileSummary } from "./ProfileDrawer";

const INITIAL_POINTER: SessionPointer = {
  mode: "home",
  itemId: "",
  stepIndex: 0,
  phase: "menu",
};

type ActivePanel = "none" | "syllabus" | "weak_words" | "transcript" | "profile" | "settings";

export default function TaallumApp() {
  const [showSplash, setShowSplash] = useState(true);
  const isDay = useIsDaytime();
  const [hasStarted, setHasStarted] = useState(false);
  const [dialect, setDialect] = useState<DialectMode>("garhwali");
  const [pointer, setPointer] = useState<SessionPointer>(INITIAL_POINTER);
  const [weakWords, setWeakWords] = useState<WeakWordEntry[]>([]);
  const [masteredCount, setMasteredCount] = useState(0);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [activePanel, setActivePanel] = useState<ActivePanel>("none");

  // Auth & RBAC state (optional shared-phone profiles — never blocks app launch!)
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [profiles, setProfiles] = useState<PublicProfileSummary[]>([]);
  const [teacherNotes, setTeacherNotes] = useState<TeacherNote[]>([]);
  const activeUserId = currentUser?.id || "guest";
  const activeUserIdRef = useRef(activeUserId);
  useEffect(() => {
    activeUserIdRef.current = activeUserId;
  }, [activeUserId]);

  // Voice & network settings
  const [handsFree, setHandsFree] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.94);
  const [captionScript, setCaptionScript] = useState<"hinglish" | "devanagari">("hinglish");
  const [recognitionLang, setRecognitionLang] = useState<"en-IN" | "hi-IN">("en-IN");
  const [isOnline, setIsOnline] = useState(true);
  const [simulateOffline, setSimulateOffline] = useState(false);

  // AI Engine state (Gemini vs Keyless)
  const [serverGeminiReady, setServerGeminiReady] = useState(false);
  const [geminiModel, setGeminiModel] = useState("gemini-3.1-flash-lite");
  const [sessionApiKey, setSessionApiKey] = useState("");
  const [forceKeyless, setForceKeyless] = useState(false);
  const [lastEngine, setLastEngine] = useState<"gemini" | "keyless">("keyless");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [masteredToast, setMasteredToast] = useState<string | null>(null);

  // Optional text input for demo/quiet testing
  const [typedInput, setTypedInput] = useState("");

  const handsFreeRef = useRef(handsFree);
  const pointerRef = useRef(pointer);
  const dialectRef = useRef(dialect);
  const weakWordsRef = useRef(weakWords);
  const turnsRef = useRef(turns);
  const offlineEffectiveRef = useRef(false);

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);
  useEffect(() => {
    pointerRef.current = pointer;
  }, [pointer]);
  useEffect(() => {
    dialectRef.current = dialect;
  }, [dialect]);
  useEffect(() => {
    weakWordsRef.current = weakWords;
  }, [weakWords]);
  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);
  useEffect(() => {
    offlineEffectiveRef.current = !isOnline || simulateOffline;
  }, [isOnline, simulateOffline]);

  const refreshAuthAndNotes = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.profiles)) setProfiles(data.profiles);
        setCurrentUser(data.user || null);
      })
      .catch(() => {});

    fetch("/api/teacher/notes")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.notes)) setTeacherNotes(data.notes);
      })
      .catch(() => {});
  }, []);

  // Reload per-user local progress whenever active sibling/profile changes
  useEffect(() => {
    setWeakWords(loadWeakWords(activeUserId));
    setMasteredCount(loadMasteredCount(activeUserId));
    setDialect(loadDialectPreference(activeUserId));
    const savedPtr = loadSessionPointer(activeUserId);
    setPointer(savedPtr || INITIAL_POINTER);
  }, [activeUserId]);

  // Hydrate network, Gemini status, and optional session on mount
  useEffect(() => {
    refreshAuthAndNotes();

    if (typeof window !== "undefined") {
      setIsOnline(navigator.onLine);
      const onOnline = () => setIsOnline(true);
      const onOffline = () => setIsOnline(false);
      window.addEventListener("online", onOnline);
      window.addEventListener("offline", onOffline);

      const storedKey = window.sessionStorage.getItem("taallum_session_gemini_key") || "";
      if (storedKey) setSessionApiKey(storedKey);

      fetch("/api/tutor")
        .then((r) => r.json())
        .then((data) => {
          if (typeof data.geminiConfigured === "boolean") {
            setServerGeminiReady(data.geminiConfigured);
            setLastEngine(data.geminiConfigured ? "gemini" : "keyless");
          }
          if (data.model) setGeminiModel(data.model);
        })
        .catch(() => {
          setServerGeminiReady(false);
        });

      return () => {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      };
    }
  }, [refreshAuthAndNotes]);

  const handleTutorTurnRef = useRef<(speech: string) => void>(() => {});

  const {
    voiceState,
    setVoiceState,
    interimTranscript,
    audioLevel,
    playbackProgress,
    sttSupported,
    micError,
    setMicError,
    activeVoiceLabel,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useVoiceEngine({
    recognitionLang,
    speechRate,
    sessionApiKey,
    isOffline: !isOnline || simulateOffline,
    onFinalTranscript: (text) => {
      handleTutorTurnRef.current(text);
    },
  });

  const applyTutorResponse = useCallback(
    (res: TutorApiResponse) => {
      setLastEngine(res.engine);
      setPointer(res.nextPointer);
      saveSessionPointer(res.nextPointer, activeUserIdRef.current);

      if (res.fallbackReason && res.engine === "keyless") {
        setStatusNotice(res.fallbackReason);
      } else if (res.engine === "gemini") {
        setStatusNotice(null);
      }

      if (
        (res.weakWordsToAdd && res.weakWordsToAdd.length > 0) ||
        (res.weakWordsProgressed && res.weakWordsProgressed.length > 0) ||
        (res.weakWordsMastered && res.weakWordsMastered.length > 0)
      ) {
        const { updated, newlyRemoved } = mergeWeakWordsUpdate(
          weakWordsRef.current,
          {
            toAdd: res.weakWordsToAdd,
            progressed: res.weakWordsProgressed,
            mastered: res.weakWordsMastered,
          },
          activeUserIdRef.current
        );
        setWeakWords(updated);
        if (newlyRemoved.length > 0) {
          setMasteredCount(loadMasteredCount(activeUserIdRef.current));
          setMasteredToast(
            `Wah! Learned & removed from Tough Words: ${newlyRemoved.join(", ")}`
          );
          setTimeout(() => setMasteredToast(null), 5000);
        }
      }

      const tutorTurn: ChatTurn = {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "tutor",
        text: res.spokenReply,
        hinglishText: res.hinglishCaption || res.spokenReply,
        englishToRepeat: res.englishToRepeat,
        pronunciationTip: res.pronunciationTip,
        feedbackType: res.feedbackType,
        engine: res.engine,
        timestamp: Date.now(),
      };

      // Voice-first: start speaking Dai's audio FIRST, reveal live captions once Dai begins talking!
      speak(res.spokenReply, {
        onStartAudio: () => {
          setTurns((prev) => [...prev.slice(-24), tutorTurn]);
        },
        onDone: () => {
          setTurns((prev) =>
            prev.some((t) => t.id === tutorTurn.id)
              ? prev
              : [...prev.slice(-24), tutorTurn]
          );
          if (handsFreeRef.current) {
            setTimeout(() => {
              startListening();
            }, 350);
          }
        },
      });
    },
    [speak, startListening]
  );

  const handleStudentInput = useCallback(
    async (userSpeech: string) => {
      const cleaned = userSpeech.trim();
      if (!cleaned) {
        setVoiceState("idle");
        return;
      }

      setHasStarted(true);
      setMicError(null);
      setVoiceState("thinking");

      const studentTurn: ChatTurn = {
        id: `s-${Date.now()}`,
        role: "student",
        text: cleaned,
        timestamp: Date.now(),
      };
      setTurns((prev) => [...prev.slice(-24), studentTurn]);

      const payload: TutorApiRequest = {
        userSpeech: cleaned,
        dialect: dialectRef.current,
        pointer: pointerRef.current,
        weakWords: weakWordsRef.current,
        recentHistory: turnsRef.current
          .filter((t) => t.role === "tutor" || t.role === "student")
          .slice(-6)
          .map((t) => ({ role: t.role as "tutor" | "student", text: t.text })),
        forceKeyless,
      };

      if (offlineEffectiveRef.current) {
        const offlineRes = runLocalTutor(payload);
        offlineRes.fallbackReason =
          "Offline / 4G valley drop — running smoothly on local cache";
        applyTutorResponse(offlineRes);
        return;
      }

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (sessionApiKey.trim()) {
          headers["x-gemini-key"] = sessionApiKey.trim();
        }
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as TutorApiResponse;
        applyTutorResponse(data);
      } catch {
        const offlineRes = runLocalTutor(payload);
        offlineRes.fallbackReason =
          "4G signal dipped — switched to built-in offline tutor";
        applyTutorResponse(offlineRes);
      }
    },
    [applyTutorResponse, forceKeyless, sessionApiKey, setMicError, setVoiceState]
  );

  useEffect(() => {
    handleTutorTurnRef.current = handleStudentInput;
  }, [handleStudentInput]);

  const startVoiceSession = useCallback(() => {
    setHasStarted(true);
    setMicError(null);
    const welcomeText = buildWelcomeMessage(dialectRef.current, weakWordsRef.current.length);
    const welcomeTurn: ChatTurn = {
      id: `w-${Date.now()}`,
      role: "tutor",
      text: welcomeText,
      hinglishText: welcomeText,
      feedbackType: "welcome",
      engine: serverGeminiReady || sessionApiKey ? "gemini" : "keyless",
      timestamp: Date.now(),
    };
    speak(welcomeText, {
      onStartAudio: () => {
        setTurns((prev) => (prev.length === 0 ? [welcomeTurn] : [...prev.slice(-24), welcomeTurn]));
      },
      onDone: () => {
        setTurns((prev) =>
          prev.some((t) => t.id === welcomeTurn.id)
            ? prev
            : [...prev.slice(-24), welcomeTurn]
        );
        if (handsFreeRef.current) {
          setTimeout(() => startListening(), 300);
        }
      },
    });
  }, [serverGeminiReady, sessionApiKey, setMicError, speak, startListening]);

  const jumpToCommand = useCallback(
    (spokenCommand: string) => {
      setActivePanel("none");
      stopSpeaking();
      stopListening();
      handleStudentInput(spokenCommand);
    },
    [handleStudentInput, stopListening, stopSpeaking]
  );

  const handleOrbClick = () => {
    if (!hasStarted) {
      startVoiceSession();
      return;
    }
    if (voiceState === "speaking") {
      stopSpeaking();
      startListening();
      return;
    }
    if (voiceState === "listening") {
      stopListening();
      setVoiceState("idle");
      return;
    }
    if (voiceState === "idle") {
      startListening();
    }
  };

  const handleDialectChange = (next: DialectMode) => {
    setDialect(next);
    saveDialectPreference(next, activeUserIdRef.current);
    if (hasStarted) {
      const pack = DIALECT_PACKS[next];
      speak(`${pack.greeting} Ab hum ${pack.label} style mein padhenge.`);
    }
  };

  const latestTutorTurn = [...turns].reverse().find((t) => t.role === "tutor");
  const isOfflineEffective = !isOnline || simulateOffline;
  const geminiEnabled =
    !forceKeyless && !isOfflineEffective && (serverGeminiReady || Boolean(sessionApiKey.trim()));

  const getCurrentBreadcrumb = () => {
    if (pointer.mode === "class_study") {
      const ch = UBSE_CHAPTERS.find((c) => c.id === pointer.itemId) ?? UBSE_CHAPTERS[0];
      return `Ch ${ch.number}: ${ch.title} (${Math.min(pointer.stepIndex + 1, ch.steps.length)}/${ch.steps.length})`;
    }
    if (pointer.mode === "daily_words") {
      const pack = DAILY_WORD_PACKS.find((p) => p.id === pointer.itemId) ?? DAILY_WORD_PACKS[0];
      return `${pack.title} (${Math.min(pointer.stepIndex + 1, pack.words.length)}/${pack.words.length})`;
    }
    if (pointer.mode === "speaking") {
      const sc = SPEAKING_SCENARIOS.find((s) => s.id === pointer.itemId) ?? SPEAKING_SCENARIOS[0];
      return `${sc.title} (${Math.min(pointer.stepIndex + 1, sc.turns.length)}/${sc.turns.length})`;
    }
    if (pointer.mode === "grammar") {
      const gr = GRAMMAR_TOPICS.find((g) => g.id === pointer.itemId) ?? GRAMMAR_TOPICS[0];
      return gr.title;
    }
    if (pointer.mode === "weak_words") {
      return `Tough Words · Need Practice (${weakWords.length})`;
    }
    return "Say any topic or tap a card!";
  };

  const modeButtons: {
    id: LearningMode;
    label: string;
    command: string;
    bg: string;
    activeBg: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "class_study",
      label: "Class",
      command: "Class 10 Chapter 1 simple Hindi mein samjhao",
      bg: "bg-[#CCFBF1]",
      activeBg: "bg-[#57CC99]",
      icon: <BookOpen className="w-4 h-4 stroke-[2.6]" />,
    },
    {
      id: "daily_words",
      label: "Words",
      command: "Daily words sikhao",
      bg: "bg-[#FEF08A]",
      activeBg: "bg-[#FFD166]",
      icon: <BookMarked className="w-4 h-4 stroke-[2.6]" />,
    },
    {
      id: "speaking",
      label: "Speak",
      command: "Speaking practice karao",
      bg: "bg-[#BAE6FD]",
      activeBg: "bg-[#56CFE1]",
      icon: <Headphones className="w-4 h-4 stroke-[2.6]" />,
    },
    {
      id: "grammar",
      label: "Grammar",
      command: "Grammar sikhao",
      bg: "bg-[#E9D5FF]",
      activeBg: "bg-[#C4B5FD]",
      icon: <SpellCheck className="w-4 h-4 stroke-[2.6]" />,
    },
    {
      id: "weak_words",
      label: "Tough",
      command: "Tough words practice karao",
      bg: "bg-[#FECDD3]",
      activeBg: "bg-[#FF8FA3]",
      icon: <RotateCcw className="w-4 h-4 stroke-[2.6]" />,
      badge: weakWords.length,
    },
  ];

  const orbScale = 1 + audioLevel * 0.2;

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <PixelValleySplash onFinish={handleSplashFinish} durationMs={5000} />;
  }

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center sm:py-4 sm:px-3">
      {/* Warm hand-drawn sketchbook phone container */}
      <main className="w-full max-w-md min-h-dvh sm:min-h-[820px] sm:max-h-[920px] bg-[#FFFDF6] sm:sketch-card sm:blob-frame flex flex-col overflow-hidden relative">
        {/* Top Sunny Cartoon Header */}
        <header className="px-4 pt-3.5 pb-2.5 bg-[#FFD166] border-b-[3px] border-[#1F1B16] flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-10 rounded-2xl bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] shadow-[2px_2px_0px_#1F1B16] flex items-center justify-center overflow-hidden px-0.5">
              <MtDaiMascot state="idle" size={38} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-extrabold tracking-tight text-[#1F1B16] leading-none">
                  Ta&apos;allum
                </h1>
                <span className="text-[11px] font-bold text-[#1F1B16] bg-[#FFFDF6] border-2 border-[#1F1B16] px-1.5 py-0.5 rounded-full leading-none">
                  ता&apos;ल्लुम
                </span>
              </div>
              <p className="text-[11px] font-bold text-[#4A3B22] mt-0.5 leading-tight">
                with Dai <span className="text-[9px] opacity-75">(Mt. Dai)</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isOfflineEffective && (
              <span
                title="Offline — running from local cache"
                className="px-2 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 bg-[#FF9F7A] text-[#1F1B16] border-2 border-[#1F1B16]"
              >
                <WifiOff className="w-3 h-3 stroke-[2.8]" />
                <span>Offline</span>
              </span>
            )}

            <button
              onClick={() => setActivePanel(activePanel === "profile" ? "none" : "profile")}
              title="Shared-Phone Profiles & Teacher Board"
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 sketch-btn cursor-pointer max-w-[130px] ${
                currentUser?.role === "teacher"
                  ? "bg-[#E9D5FF] text-[#1F1B16]"
                  : currentUser
                  ? "bg-[#80ED99] text-[#1F1B16]"
                  : "bg-[#FFFDF6] text-[#1F1B16]"
              }`}
            >
              {currentUser?.role === "teacher" ? (
                <ShieldCheck className="w-3.5 h-3.5 stroke-[2.6] shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 stroke-[2.6] shrink-0" />
              )}
              <span className="truncate">
                {currentUser ? currentUser.name : "Sign In"}
              </span>
            </button>

            <button
              onClick={() => setActivePanel(activePanel === "settings" ? "none" : "settings")}
              aria-label="Open Settings"
              className="p-2 rounded-2xl bg-[#FFFDF6] text-[#1F1B16] sketch-btn cursor-pointer"
            >
              <Settings className="w-4 h-4 stroke-[2.6]" />
            </button>
          </div>
        </header>

        {/* Hand-drawn Himalayan Hills & Clouds Banner (Day Sun / Night Moon) + Dialect Pills */}
        <div className={`relative border-b-[3px] border-[#1F1B16] ${isDay ? "bg-[#D8F3FF]" : "bg-[#1E2952]"}`}>
          <HimalayanBackdrop isDay={isDay} />
          {/* Dialect Touch Selector floating neatly over the green hills */}
          <div className="absolute inset-x-3 bottom-2 flex items-center gap-1.5">
            {(["hindi", "garhwali", "kumaoni"] as DialectMode[]).map((d) => {
              const active = dialect === d;
              return (
                <button
                  key={d}
                  onClick={() => handleDialectChange(d)}
                  className={`flex-1 py-1.5 px-2 rounded-full text-[11px] font-extrabold text-[#1F1B16] cursor-pointer transition ${
                    active
                      ? "bg-[#FFD166] border-[2.5px] border-[#1F1B16] shadow-[2px_2px_0px_#1F1B16] -translate-y-0.5"
                      : "bg-[#FFFDF6]/90 border-2 border-[#1F1B16]/80 hover:bg-[#FFFDF6]"
                  }`}
                >
                  {d === "hindi" ? "Simple Hindi" : d === "garhwali" ? "Garhwali Mix" : "Kumaoni Mix"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Celebratory Mastery Toast / Subtle Notice */}
        {masteredToast && (
          <div className="mx-4 mt-2.5 px-3 py-2 rounded-2xl bg-[#80ED99] sketch-card-sm text-[#1F1B16] text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 stroke-[2.8]" />
            <span>{masteredToast}</span>
          </div>
        )}

        {statusNotice && !masteredToast && (
          <div className="mx-4 mt-2 px-3 py-1.5 rounded-2xl bg-[#E0F2FE] border-2 border-[#1F1B16] text-[11px] font-bold text-[#1F1B16] flex items-center justify-between gap-2">
            <span className="truncate">{statusNotice}</span>
            <button
              onClick={() => setStatusNotice(null)}
              className="text-[#1F1B16] hover:opacity-70 shrink-0 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5 stroke-[2.8]" />
            </button>
          </div>
        )}

        {/* CENTER PLAYFUL VOICE STAGE */}
        <section className="flex-1 flex flex-col items-center justify-between px-4 py-3.5 gap-3 overflow-y-auto">
          {/* Active Topic Pill */}
          <button
            onClick={() => setActivePanel(activePanel === "syllabus" ? "none" : "syllabus")}
            className="px-3.5 py-1.5 rounded-full bg-[#FFF4CC] hover:bg-[#FFE899] sketch-btn text-xs font-extrabold text-[#1F1B16] flex items-center gap-1.5 max-w-full cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-[#0E7C5B] stroke-[2.6] shrink-0" />
            <span className="truncate">{getCurrentBreadcrumb()}</span>
          </button>

          {/* GIANT CARTOON VOICE ORB WITH MASCOT */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center w-48 h-48">
              {/* Hand-drawn dashed outer comic sound ring */}
              {(voiceState === "listening" || voiceState === "speaking") && (
                <div
                  className={`absolute inset-1 rounded-full border-[3.5px] border-dashed border-[#1F1B16] animate-cartoon-pulse ${
                    voiceState === "listening" ? "bg-[#80ED99]/40" : "bg-[#FFD166]/45"
                  }`}
                />
              )}

              {/* Live audio-reactive cartoon halo */}
              <div
                style={{ transform: `scale(${voiceState === "listening" ? orbScale : 1})` }}
                className={`absolute inset-4 rounded-full transition-transform duration-100 border-[3px] border-[#1F1B16]/25 ${
                  voiceState === "listening"
                    ? "bg-[#80ED99]/45"
                    : voiceState === "speaking"
                    ? "bg-[#FFD166]/55"
                    : "bg-[#BAE6FD]/35"
                }`}
              />

              {/* Giant tactile cartoon button */}
              <button
                onClick={handleOrbClick}
                aria-label={
                  !hasStarted
                    ? "Start Ta'allum Voice Session"
                    : voiceState === "listening"
                    ? "Stop listening"
                    : voiceState === "speaking"
                    ? "Interrupt and speak"
                    : "Tap to speak"
                }
                className={`relative z-10 w-40 h-40 rounded-full sketch-orb flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  voiceState === "listening"
                    ? "bg-[#57CC99]"
                    : voiceState === "speaking"
                    ? "bg-[#FFD166]"
                    : voiceState === "thinking"
                    ? "bg-[#7DD3FC]"
                    : "bg-[#FF9F7A]"
                }`}
              >
                <MtDaiMascot state={voiceState} size={100} />
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFFDF6] border-2 border-[#1F1B16] text-[11px] font-extrabold tracking-wide uppercase text-[#1F1B16] -mt-1 flex items-center gap-1">
                  {voiceState === "listening" ? (
                    <>
                      <Mic className="w-3 h-3 stroke-[2.8]" />
                      Listening
                    </>
                  ) : voiceState === "speaking" ? (
                    <>
                      <Volume2 className="w-3 h-3 stroke-[2.8]" />
                      Speaking
                    </>
                  ) : voiceState === "thinking" ? (
                    <>
                      <Sparkles className="w-3 h-3 stroke-[2.8] animate-spin" />
                      Thinking
                    </>
                  ) : !hasStarted ? (
                    <>
                      <Mic className="w-3 h-3 stroke-[2.8]" />
                      Tap to Start
                    </>
                  ) : handsFree ? (
                    <>
                      <Mic className="w-3 h-3 stroke-[2.8]" />
                      Tap &amp; Talk
                    </>
                  ) : (
                    <>
                      <Mic className="w-3 h-3 stroke-[2.8]" />
                      Push to Talk
                    </>
                  )}
                </span>
              </button>
            </div>

            {/* Live wave bars & hearing caption */}
            <div className="min-h-[34px] px-2 text-center flex flex-col items-center justify-center">
              {voiceState === "listening" && (
                <CartoonWaveBars active level={audioLevel} color="#57CC99" />
              )}
              {interimTranscript ? (
                <p className="text-sm text-[#0E7C5B] font-extrabold bg-[#E8FFF2] border-2 border-[#1F1B16] px-3 py-0.5 rounded-full mt-1">
                  &ldquo;{interimTranscript}&rdquo;
                </p>
              ) : micError ? (
                <p className="text-xs font-bold text-[#9A3412] bg-[#FFEDD5] border-2 border-[#1F1B16] px-2.5 py-1 rounded-xl">
                  {micError}
                </p>
              ) : !hasStarted ? (
                <p className="text-xs font-bold text-[#5C4D3C]">
                  Earphones lagao aur tap karo — bolkar English seekho!
                </p>
              ) : voiceState === "listening" ? (
                <p className="text-xs font-bold text-[#0E7C5B]">
                  Hindi, Hinglish, ya English mein aaram se bolo...
                </p>
              ) : voiceState === "speaking" ? (
                <p className="text-xs font-bold text-[#8A5A00]">
                  Tap the buddy anytime to interrupt and speak!
                </p>
              ) : (
                <p className="text-xs font-bold text-[#5C4D3C]">
                  {handsFree ? "Hands-Free Walk Mode ON" : "Wind-Safe Push-to-Talk Mode"}
                </p>
              )}
            </div>
          </div>

          {/* CARTOON SPEECH BUBBLE CARD (Tutor Reply) */}
          <div className="w-full relative mt-1">
            {/* Speech bubble pointer triangle pointing up to mascot */}
            <div
              className="w-4 h-4 bg-[#FFFFFF] border-l-[3px] border-t-[3px] border-[#1F1B16] rotate-45 absolute -top-2.5 left-1/2 -translate-x-1/2 z-10"
              aria-hidden="true"
            />
            <div className="w-full blob-bubble bg-[#FFFFFF] sketch-card p-3.5 space-y-2.5 relative">
              {latestTutorTurn ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F1B16] bg-[#FFD166] border-2 border-[#1F1B16] px-2.5 py-0.5 rounded-full flex items-center gap-1 w-fit">
                        <Volume2 className="w-3.5 h-3.5 stroke-[2.8]" />
                        Dai says
                      </span>
                      <span className="text-[9px] font-bold text-[#7A6A55] pl-2.5 leading-tight mt-0.5">
                        Mt. Dai
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          setCaptionScript((prev) =>
                            prev === "hinglish" ? "devanagari" : "hinglish"
                          )
                        }
                        title="Switch Live Caption Script"
                        className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F3E8FF] text-[#1F1B16] sketch-btn cursor-pointer"
                      >
                        {captionScript === "hinglish" ? "Hinglish" : "हिंदी"}
                      </button>
                      <button
                        onClick={() => speak(latestTutorTurn.text)}
                        className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#1F1B16] sketch-btn cursor-pointer"
                      >
                        Replay
                      </button>
                      <button
                        onClick={() =>
                          speak(latestTutorTurn.englishToRepeat || latestTutorTurn.text, {
                            rateOverride: 0.75,
                          })
                        }
                        className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#B7F4D8] text-[#1F1B16] sketch-btn cursor-pointer"
                      >
                        Slow
                      </button>
                    </div>
                  </div>

                  {/* Live captions revealed progressively as Dai speaks! */}
                  {(() => {
                    const fullCaption =
                      captionScript === "hinglish"
                        ? latestTutorTurn.hinglishText || latestTutorTurn.text
                        : latestTutorTurn.text;
                    const words = fullCaption.split(/\s+/);
                    const visibleCount =
                      voiceState === "speaking"
                        ? Math.max(2, Math.ceil(words.length * playbackProgress))
                        : words.length;
                    const visibleText = words.slice(0, visibleCount).join(" ");
                    return (
                      <p className="text-sm font-bold leading-relaxed text-[#1F1B16]">
                        {visibleText}
                        {voiceState === "speaking" && visibleCount < words.length && (
                          <span className="inline-block w-1.5 h-3.5 bg-[#3B9EFF] rounded-sm ml-1 align-middle animate-pulse" />
                        )}
                      </p>
                    );
                  })()}

                  {latestTutorTurn.englishToRepeat && (
                    <div className="rounded-2xl bg-[#FFF3B0] border-[2.5px] border-[#1F1B16] p-2.5 space-y-1 shadow-[3px_3px_0px_#1F1B16]">
                      <div className="text-[10px] uppercase tracking-wider font-extrabold text-[#7C4D00]">
                        Say This Aloud in English
                      </div>
                      <p className="text-sm font-extrabold text-[#1F1B16]">
                        &ldquo;{latestTutorTurn.englishToRepeat}&rdquo;
                      </p>
                      {latestTutorTurn.pronunciationTip && (
                        <p className="text-xs font-bold text-[#4A3B22]">
                          Tip: {latestTutorTurn.pronunciationTip}
                        </p>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-1 text-center py-0.5">
                  <p className="text-sm font-extrabold text-[#1F1B16]">
                    {DIALECT_PACKS[dialect].cardHeadline}
                  </p>
                  <p className="text-[9px] font-bold tracking-wider uppercase text-[#7A6A55]">
                    Mt. Dai
                  </p>
                  <p className="text-xs font-bold text-[#5C4D3C] leading-relaxed pt-0.5">
                    {DIALECT_PACKS[dialect].cardSubline}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* 5 BRIGHT COLORFUL CARTOON MODE BUTTONS */}
          <div className="w-full grid grid-cols-5 gap-2">
            {modeButtons.map((btn) => {
              const active = pointer.mode === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => jumpToCommand(btn.command)}
                  className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl sketch-btn text-[11px] font-extrabold text-[#1F1B16] cursor-pointer ${
                    active ? `${btn.activeBg} -translate-y-0.5` : btn.bg
                  }`}
                >
                  {btn.icon}
                  <span className="truncate max-w-full">{btn.label}</span>
                  {typeof btn.badge === "number" && btn.badge > 0 && (
                    <span className="absolute -top-2 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#FF595E] border-2 border-[#1F1B16] text-white text-[10px] font-extrabold flex items-center justify-center shadow-[1px_1px_0px_#1F1B16]">
                      {btn.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* CHUNKY BOTTOM SKETCHBOOK DOCK */}
        <footer className="px-3 py-2.5 border-t-[3px] border-[#1F1B16] bg-[#FFF4D2] flex items-center justify-between gap-2">
          <button
            onClick={() => setActivePanel(activePanel === "syllabus" ? "none" : "syllabus")}
            className={`flex-1 py-2 px-2 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 sketch-btn cursor-pointer ${
              activePanel === "syllabus" ? "bg-[#57CC99] text-[#1F1B16]" : "bg-[#FFFDF6] text-[#1F1B16]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 stroke-[2.6]" />
            <span>Syllabus</span>
          </button>

          <button
            onClick={() => setActivePanel(activePanel === "weak_words" ? "none" : "weak_words")}
            className={`flex-1 py-2 px-2 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 sketch-btn cursor-pointer ${
              activePanel === "weak_words" ? "bg-[#FF9F7A] text-[#1F1B16]" : "bg-[#FFFDF6] text-[#1F1B16]"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.6]" />
            <span>Tough ({weakWords.length})</span>
          </button>

          <button
            onClick={() => setActivePanel(activePanel === "transcript" ? "none" : "transcript")}
            className={`flex-1 py-2 px-2 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 sketch-btn cursor-pointer ${
              activePanel === "transcript" ? "bg-[#7DD3FC] text-[#1F1B16]" : "bg-[#FFFDF6] text-[#1F1B16]"
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5 stroke-[2.6]" />
            <span>Chat</span>
          </button>

          <button
            onClick={() => setHandsFree((prev) => !prev)}
            title="Toggle Hands-Free vs Push-to-Talk"
            className={`py-2 px-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-center sketch-btn cursor-pointer ${
              handsFree ? "bg-[#80ED99] text-[#1F1B16]" : "bg-[#E2E8F0] text-[#1F1B16]"
            }`}
          >
            {handsFree ? (
              <Headphones className="w-4 h-4 stroke-[2.6]" />
            ) : (
              <MicOff className="w-4 h-4 stroke-[2.6]" />
            )}
          </button>
        </footer>

        {/* BRIGHT SKETCHBOOK SLIDE-UP DRAWERS */}
        {activePanel !== "none" && (
          <div className="absolute inset-x-0 bottom-0 top-14 bg-[#FFFDF6] z-30 flex flex-col border-t-[3px] border-[#1F1B16]">
            <div className="px-4 py-3 border-b-[3px] border-[#1F1B16] bg-[#FFD166] flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#1F1B16]">
                {activePanel === "syllabus" && "UBSE Syllabus & Voice Modes"}
                {activePanel === "weak_words" &&
                  `Tough Words · Need Practice (${weakWords.length} saved · ${masteredCount} learned)`}
                {activePanel === "transcript" && "Voice Chat & Quick Type"}
                {activePanel === "profile" && "Shared-Phone Profiles & Teacher Board"}
                {activePanel === "settings" && "Voice, 4G & Gemini Settings"}
              </h2>
              <button
                onClick={() => setActivePanel("none")}
                className="p-1.5 rounded-xl bg-[#FFFDF6] text-[#1F1B16] sketch-btn cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4 stroke-[2.8]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* SYLLABUS DRAWER */}
              {activePanel === "syllabus" && (
                <>
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0E7C5B]">
                      UBSE Class 10 English (First Flight)
                    </h3>
                    {UBSE_CHAPTERS.map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() =>
                          jumpToCommand(`Class 10 Chapter ${ch.number} ${ch.title} samjhao`)
                        }
                        className="w-full text-left p-3 rounded-2xl bg-[#E8FFF2] hover:bg-[#CCFBF1] sketch-btn cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#1F1B16]">
                            Ch {ch.number}: {ch.title}
                          </span>
                          <span className="text-[11px] font-extrabold bg-[#FFFDF6] border-2 border-[#1F1B16] px-2 py-0.5 rounded-full shrink-0">
                            {ch.steps.length} steps
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#4A3B22] mt-1">
                          {ch.shortHindiIntro}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                      Daily English Words
                    </h3>
                    <div className="grid grid-cols-1 gap-2.5">
                      {DAILY_WORD_PACKS.map((pack) => (
                        <button
                          key={pack.id}
                          onClick={() => {
                            const nextPtr: SessionPointer = {
                              mode: "daily_words",
                              itemId: pack.id,
                              stepIndex: 0,
                              phase: "teaching",
                            };
                            setPointer(nextPtr);
                            pointerRef.current = nextPtr;
                            jumpToCommand("repeat");
                          }}
                          className="text-left p-3 rounded-2xl bg-[#FEF9C3] hover:bg-[#FEF08A] sketch-btn cursor-pointer"
                        >
                          <div className="text-sm font-extrabold text-[#1F1B16]">
                            {pack.title}
                          </div>
                          <div className="text-xs font-bold text-[#5C4D3C]">
                            {pack.hindiTitle} · {pack.words.length} words
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0369A1]">
                      Daily Speaking &amp; Easy Grammar
                    </h3>
                    <div className="grid grid-cols-1 gap-2.5">
                      {SPEAKING_SCENARIOS.map((sc) => (
                        <button
                          key={sc.id}
                          onClick={() => {
                            const nextPtr: SessionPointer = {
                              mode: "speaking",
                              itemId: sc.id,
                              stepIndex: 0,
                              phase: "teaching",
                            };
                            setPointer(nextPtr);
                            pointerRef.current = nextPtr;
                            jumpToCommand("repeat");
                          }}
                          className="text-left p-3 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] sketch-btn cursor-pointer"
                        >
                          <div className="text-sm font-extrabold text-[#1F1B16]">
                            {sc.title}
                          </div>
                          <div className="text-xs font-bold text-[#334155]">
                            {sc.hindiTitle}
                          </div>
                        </button>
                      ))}
                      {GRAMMAR_TOPICS.map((gr) => (
                        <button
                          key={gr.id}
                          onClick={() => {
                            const nextPtr: SessionPointer = {
                              mode: "grammar",
                              itemId: gr.id,
                              stepIndex: 0,
                              phase: "teaching",
                            };
                            setPointer(nextPtr);
                            pointerRef.current = nextPtr;
                            jumpToCommand("repeat");
                          }}
                          className="text-left p-3 rounded-2xl bg-[#F3E8FF] hover:bg-[#E9D5FF] sketch-btn cursor-pointer"
                        >
                          <div className="text-sm font-extrabold text-[#1F1B16]">
                            {gr.title}
                          </div>
                          <div className="text-xs font-bold text-[#4C1D95]">
                            {gr.hindiTitle}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* TOUGH WORDS (NEED PRACTICE) DRAWER */}
              {activePanel === "weak_words" && (
                <div className="space-y-3">
                  <div className="p-3 rounded-2xl bg-[#FEF08A] sketch-card-sm text-xs font-bold text-[#1F1B16] leading-relaxed">
                    Words that need a little extra practice stay saved locally for <strong>5 days</strong>. Answer a word right{" "}
                    <strong>{WEAK_WORD_MASTERY_TARGET} times</strong> in voice practice and Dai celebrates and removes it automatically!
                  </div>

                  {weakWords.length === 0 ? (
                    <div className="text-center py-8 space-y-2">
                      <CheckCircle2 className="w-11 h-11 text-[#0E7C5B] stroke-[2.5] mx-auto" />
                      <p className="text-sm font-extrabold text-[#1F1B16]">
                        All Clear — No Tough Words Left!
                      </p>
                      <p className="text-xs font-bold text-[#5C4D3C]">
                        Start Class Study or Daily Words — any word that needs extra practice will save here for your next walk.
                      </p>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => jumpToCommand("Tough words practice karao")}
                        className="w-full py-2.5 rounded-2xl bg-[#57CC99] text-[#1F1B16] font-extrabold text-sm flex items-center justify-center gap-2 sketch-btn cursor-pointer"
                      >
                        <Mic className="w-4 h-4 stroke-[2.8]" />
                        Practice Tough Words by Voice Now
                      </button>

                      {weakWords.map((w) => (
                        <div
                          key={w.word}
                          className="p-3 rounded-2xl bg-[#FFF1F2] sketch-card-sm space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-extrabold text-[#1F1B16]">
                                  {w.word}
                                </span>
                                <span className="text-[11px] font-bold bg-[#FFFDF6] border-2 border-[#1F1B16] px-2 py-0.5 rounded-full">
                                  {w.phonetic}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-[#4A3B22] mt-1">
                                {w.hindiMeaning}
                              </p>
                            </div>
                            <button
                              onClick={() =>
                                setWeakWords((prev) =>
                                  removeWeakWordManually(prev, w.word, activeUserIdRef.current)
                                )
                              }
                              title="Mark learned and remove"
                              className="p-1.5 rounded-xl bg-[#FFFDF6] hover:bg-[#FECACA] text-[#1F1B16] sketch-btn cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[2.6]" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-bold text-[#5C4D3C] pt-1">
                            <span>
                              Learned: {w.correctStreak}/{WEAK_WORD_MASTERY_TARGET}
                            </span>
                            <span>
                              {getDaysRemaining(w)}d left · {w.source}
                            </span>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {/* TRANSCRIPT + TEXT FALLBACK DRAWER */}
              {activePanel === "transcript" && (
                <div className="flex flex-col h-full justify-between gap-3">
                  <div className="space-y-2.5">
                    {turns.length === 0 ? (
                      <p className="text-xs font-bold text-[#5C4D3C] text-center py-6">
                        Your spoken conversation with Ta&apos;allum will appear here!
                      </p>
                    ) : (
                      turns.map((turn) => (
                        <div
                          key={turn.id}
                          className={`p-3 rounded-2xl text-xs font-bold leading-relaxed sketch-card-sm ${
                            turn.role === "student"
                              ? "bg-[#CCFBF1] text-[#1F1B16] ml-8"
                              : "bg-[#FFFFFF] text-[#1F1B16] mr-6"
                          }`}
                        >
                          <div className="text-[10px] uppercase tracking-wider font-extrabold mb-1 text-[#5C4D3C]">
                            {turn.role === "student"
                              ? "You spoke"
                              : `Dai (${turn.engine === "gemini" ? "Gemini AI" : "Keyless"})`}
                          </div>
                          <p>{turn.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!typedInput.trim()) return;
                      const msg = typedInput.trim();
                      setTypedInput("");
                      setActivePanel("none");
                      handleStudentInput(msg);
                    }}
                    className="flex items-center gap-2 pt-2 border-t-[2.5px] border-[#1F1B16]"
                  >
                    <input
                      type="text"
                      value={typedInput}
                      onChange={(e) => setTypedInput(e.target.value)}
                      placeholder="No mic? Type in Hindi or English..."
                      className="flex-1 bg-[#FFFFFF] border-[2.5px] border-[#1F1B16] rounded-2xl px-3 py-2 text-xs font-bold text-[#1F1B16] placeholder:text-[#8C7A65] focus:outline-none focus:bg-[#FFF9DB]"
                    />
                    <button
                      type="submit"
                      className="p-2.5 rounded-2xl bg-[#FFD166] text-[#1F1B16] sketch-btn cursor-pointer"
                      aria-label="Send message"
                    >
                      <Send className="w-4 h-4 stroke-[2.8]" />
                    </button>
                  </form>
                </div>
              )}

              {/* PROFILE & TEACHER RBAC DRAWER */}
              {activePanel === "profile" && (
                <ProfileDrawer
                  currentUser={currentUser}
                  profiles={profiles}
                  teacherNotes={teacherNotes}
                  onAuthChanged={(u) => setCurrentUser(u)}
                  onRefreshData={refreshAuthAndNotes}
                  onPracticeNote={(prompt) => jumpToCommand(prompt)}
                />
              )}

              {/* SETTINGS DRAWER */}
              {activePanel === "settings" && (
                <div className="space-y-3.5 text-xs">
                  <div className="p-3 rounded-2xl bg-[#E8FFF2] sketch-card-sm flex items-center justify-between gap-3">
                    <div>
                      <div className="font-extrabold text-[#1F1B16]">Hands-Free Walk Mode</div>
                      <p className="font-bold text-[#4A3B22] mt-0.5">
                        Auto-listens after Ta&apos;allum speaks. Turn off for windy trails (Push-to-Talk).
                      </p>
                    </div>
                    <button
                      onClick={() => setHandsFree((p) => !p)}
                      className={`px-3 py-1.5 rounded-xl font-extrabold shrink-0 sketch-btn cursor-pointer ${
                        handsFree ? "bg-[#57CC99] text-[#1F1B16]" : "bg-[#FFFDF6] text-[#1F1B16]"
                      }`}
                    >
                      {handsFree ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#FEF9C3] sketch-card-sm space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#1F1B16]">
                        Dai&apos;s Voice
                      </span>
                      <span className="text-[11px] font-extrabold bg-[#FFFDF6] border-2 border-[#1F1B16] px-2.5 py-0.5 rounded-full">
                        {activeVoiceLabel}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-[#5C4D3C]">
                      Locked to Gemini 3.8 Orus (falls back to offline device voice only if offline or no API key is set).
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-extrabold text-[#1F1B16]">Speaking Speed</span>
                      <span className="font-extrabold bg-[#FFFDF6] border-2 border-[#1F1B16] px-2 py-0.5 rounded-full">
                        {speechRate.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.72"
                      max="1.1"
                      step="0.02"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                      className="w-full accent-[#1F1B16]"
                    />
                  </div>

                  <div className="p-3 rounded-2xl bg-[#E0F2FE] sketch-card-sm space-y-2">
                    <div className="font-extrabold text-[#1F1B16]">
                      Speech Recognition Accent Profile
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setRecognitionLang("en-IN")}
                        className={`py-2 px-2 rounded-xl font-extrabold sketch-btn cursor-pointer ${
                          recognitionLang === "en-IN"
                            ? "bg-[#FFD166] text-[#1F1B16]"
                            : "bg-[#FFFDF6] text-[#5C4D3C]"
                        }`}
                      >
                        Indian English / Hinglish
                      </button>
                      <button
                        onClick={() => setRecognitionLang("hi-IN")}
                        className={`py-2 px-2 rounded-xl font-extrabold sketch-btn cursor-pointer ${
                          recognitionLang === "hi-IN"
                            ? "bg-[#FFD166] text-[#1F1B16]"
                            : "bg-[#FFFDF6] text-[#5C4D3C]"
                        }`}
                      >
                        Hindi Primary (hi-IN)
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#FFFFFF] sketch-card-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#1F1B16]">
                        AI Engine ({geminiModel})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-extrabold border-2 border-[#1F1B16] ${
                          geminiEnabled ? "bg-[#80ED99]" : "bg-[#BAE6FD]"
                        }`}
                      >
                        {geminiEnabled ? "Gemini Active" : "Keyless Mode"}
                      </span>
                    </div>
                    <p className="font-bold text-[#5C4D3C] leading-relaxed">
                      {serverGeminiReady
                        ? "Server GEMINI_API_KEY is active. Falls back automatically to Built-In Keyless Mode if 4G drops."
                        : "GEMINI_API_KEY is not set on server — running fully in Built-In Keyless Mode! Paste a free Gemini key below to try live AI in this browser session."}
                    </p>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-[#1F1B16] block">
                        Optional Session Gemini API Key (not saved to repo)
                      </label>
                      <input
                        type="password"
                        value={sessionApiKey}
                        onChange={(e) => {
                          const v = e.target.value;
                          setSessionApiKey(v);
                          if (typeof window !== "undefined") {
                            window.sessionStorage.setItem("taallum_session_gemini_key", v);
                          }
                        }}
                        placeholder="Paste key or leave empty for Keyless Mode"
                        className="w-full bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] rounded-xl px-3 py-2 text-xs font-bold text-[#1F1B16] placeholder:text-[#8C7A65] focus:outline-none focus:bg-[#FFF9DB]"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-extrabold text-[#1F1B16]">
                        Force Built-In Keyless Mode
                      </span>
                      <button
                        onClick={() => setForceKeyless((p) => !p)}
                        className={`px-3 py-1 rounded-xl font-extrabold sketch-btn cursor-pointer ${
                          forceKeyless ? "bg-[#7DD3FC]" : "bg-[#FFFDF6]"
                        }`}
                      >
                        {forceKeyless ? "Keyless Forced" : "Auto"}
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#FFEDD5] sketch-card-sm flex items-center justify-between gap-3">
                    <div>
                      <div className="font-extrabold text-[#1F1B16] flex items-center gap-1.5">
                        {isOfflineEffective ? (
                          <WifiOff className="w-4 h-4 stroke-[2.6]" />
                        ) : (
                          <Wifi className="w-4 h-4 stroke-[2.6]" />
                        )}
                        Simulate 4G Valley Blind Spot
                      </div>
                      <p className="font-bold text-[#5C4D3C] mt-0.5">
                        See how Ta&apos;allum keeps teaching smoothly offline when 4G drops.
                      </p>
                    </div>
                    <button
                      onClick={() => setSimulateOffline((p) => !p)}
                      className={`px-3 py-1.5 rounded-xl font-extrabold shrink-0 sketch-btn cursor-pointer ${
                        simulateOffline ? "bg-[#FF9F7A]" : "bg-[#FFFDF6]"
                      }`}
                    >
                      {simulateOffline ? "Offline Sim" : "Live"}
                    </button>
                  </div>

                  {!sttSupported && (
                    <div className="p-3 rounded-2xl bg-[#FECACA] sketch-card-sm font-bold text-[#1F1B16]">
                      Browser voice recognition works best in Google Chrome on Mac/Android. You can also use the Chat tab text box!
                    </div>
                  )}

                  <div className="text-[11px] font-bold text-[#5C4D3C] text-center pt-1">
                    Last reply engine:{" "}
                    <strong>
                      {lastEngine === "gemini" ? "Gemini AI" : "Built-In Keyless Engine"}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

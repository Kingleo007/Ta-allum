"use client";

import React, { useEffect, useState } from "react";
import { VoiceState } from "@/hooks/useVoiceEngine";

/**
 * Helper to check if local time is daytime (6:00 - 17:59) or nighttime.
 */
export function useIsDaytime(): boolean {
  const [isDay, setIsDay] = useState(true);
  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour >= 6 && hour < 18);
  }, []);
  return isDay;
}

/**
 * Blue Cartoon Mountain Mascot: "Mt. Dai" (Dai = elder brother in Pahadi)
 * Inspired by snow-capped mountain with cool wayfarer sunglasses & warm friendly smile.
 */
export function MtDaiMascot({
  state,
  size = 96,
}: {
  state: VoiceState;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 150 120"
      className={state === "idle" ? "animate-float" : ""}
      aria-label="Mt. Dai mascot"
    >
      {/* Mountain main body (vibrant Himalayan Blue!) */}
      <path
        d="M10 104 C26 95 36 74 44 62 C50 53 56 44 62 34 C69 22 76 14 82 14 C89 14 96 26 104 42 C110 53 118 55 123 66 C128 76 135 90 142 103 C112 110 42 110 10 104 Z"
        fill="#3B9EFF"
        stroke="#1F1B16"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Left bright blue highlight */}
      <path
        d="M16 101 C30 92 40 73 48 60 C52 54 57 48 61 42 C53 62 42 84 26 99 Z"
        fill="#7CC4FF"
        opacity="0.7"
      />

      {/* Right deeper blue shadow slope */}
      <path
        d="M104 44 C112 56 121 63 139 101 C124 105 108 106 94 106 C103 94 106 72 104 44 Z"
        fill="#1D6FD8"
        opacity="0.65"
      />

      {/* Dripping cartoon snow cap */}
      <path
        d="M55 46 C61 33 72 15 82 15 C90 15 97 27 104 42 C100 47 95 45 92 40 C89 48 85 57 79 56 C74 55 74 43 70 40 C66 47 61 52 55 46 Z"
        fill="#F0FAFF"
        stroke="#1F1B16"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      {/* Subtle ice-blue shadow on snow cap */}
      <path
        d="M82 17 C88 18 94 28 101 41 C97 44 93 41 91 37 C88 45 84 53 80 53 C84 41 85 27 82 17 Z"
        fill="#C8ECFF"
      />

      {/* Subtle mountain ridge ink lines */}
      <path
        d="M36 96 Q44 86 48 82"
        fill="none"
        stroke="#1F1B16"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M118 96 Q111 87 107 83"
        fill="none"
        stroke="#1F1B16"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Cool Wayfarer Sunglasses (tilts playfully when listening/thinking) */}
      <g
        transform={
          state === "listening"
            ? "rotate(-3 75 68)"
            : state === "thinking"
            ? "rotate(3 75 68)"
            : undefined
        }
      >
        {/* Top frame & bridge */}
        <path
          d="M38 56 L112 56 L112 63 L107 65 C106 76 98 83 88 83 C79 83 75 76 74 68 L72 68 C71 76 67 83 58 83 C48 83 40 76 39 65 L38 63 Z"
          fill="#1F1B16"
          stroke="#1F1B16"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Left lens */}
        <path
          d="M44 61 L69 61 C69 72 65 78 57 78 C49 78 44 72 44 61 Z"
          fill="#2D3138"
        />
        {/* Right lens */}
        <path
          d="M78 61 L103 61 C103 72 98 78 90 78 C82 78 78 72 78 61 Z"
          fill="#2D3138"
        />
        {/* Glossy comic shine streaks on sunglasses */}
        <path
          d="M49 74 L57 62 M56 76 L64 63"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity={state === "listening" ? "0.85" : "0.45"}
        />
        <path
          d="M83 74 L91 62 M90 76 L98 63"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity={state === "listening" ? "0.85" : "0.45"}
        />
        {/* Tiny silver corner studs on frame */}
        <circle cx="42" cy="59.5" r="1.5" fill="#FFFDF6" />
        <circle cx="108" cy="59.5" r="1.5" fill="#FFFDF6" />
      </g>

      {/* Warm friendly mouth below the shades */}
      {state === "speaking" ? (
        <path
          d="M64 87 Q74 102 84 87 Z"
          fill="#FF7F6B"
          stroke="#1F1B16"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
      ) : state === "thinking" ? (
        <path
          d="M68 91 Q74 88 80 92"
          fill="none"
          stroke="#1F1B16"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M65 88 Q74 98 83 88"
          fill="none"
          stroke="#1F1B16"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      )}

      {/* Little comic thinking dots near snowy peak */}
      {state === "thinking" && (
        <g>
          <circle cx="114" cy="26" r="3.5" fill="#FFD166" stroke="#1F1B16" strokeWidth="2" />
          <circle cx="124" cy="17" r="5" fill="#FFD166" stroke="#1F1B16" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/**
 * Hand-drawn cartoon Himalayan hills banner — Sun in daytime, Moon + stars at nighttime!
 */
export function HimalayanBackdrop({ isDay }: { isDay: boolean }) {
  return (
    <svg
      viewBox="0 0 420 112"
      className="w-full h-24 pointer-events-none select-none shrink-0"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Sky */}
      <rect width="420" height="112" fill={isDay ? "#D8F3FF" : "#1E2952"} />

      {isDay ? (
        <>
          {/* Warm daytime Sun */}
          <g transform="translate(352, 32)">
            <circle cx="0" cy="0" r="18" fill="#FFD166" stroke="#1F1B16" strokeWidth="3" />
            <line x1="0" y1="-27" x2="0" y2="-22" stroke="#1F1B16" strokeWidth="3" strokeLinecap="round" />
            <line x1="23" y1="-14" x2="18" y2="-10" stroke="#1F1B16" strokeWidth="3" strokeLinecap="round" />
            <line x1="27" y1="5" x2="21" y2="4" stroke="#1F1B16" strokeWidth="3" strokeLinecap="round" />
            <line x1="-23" y1="-14" x2="-18" y2="-10" stroke="#1F1B16" strokeWidth="3" strokeLinecap="round" />
            <line x1="-27" y1="5" x2="-21" y2="4" stroke="#1F1B16" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Fluffy daytime cloud */}
          <path
            d="M32 45 C22 45 18 33 28 28 C30 16 48 12 58 22 C68 16 84 24 82 36 C90 38 88 47 76 47 Z"
            fill="#FFFFFF"
            stroke="#1F1B16"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          {/* Nighttime Moon & pixel-like twinkling stars */}
          <path
            d="M356 14 C343 16 336 29 341 41 C346 52 361 55 371 48 C360 49 351 41 351 30 C351 23 353 18 356 14 Z"
            fill="#FEF08A"
            stroke="#1F1B16"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="46" cy="24" r="3" fill="#FEF08A" />
          <circle cx="118" cy="18" r="2.2" fill="#FFFFFF" />
          <circle cx="246" cy="22" r="2.8" fill="#FEF08A" />
          <circle cx="294" cy="36" r="2" fill="#FFFFFF" />
          <circle cx="164" cy="34" r="2" fill="#FFFFFF" />
        </>
      )}

      {/* Distant blue Himalayan peaks */}
      <path
        d="M-8 114 L68 54 L126 86 L206 38 L288 82 L352 50 L430 114 Z"
        fill={isDay ? "#7CC4FF" : "#3B5B9D"}
        stroke="#1F1B16"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M180 54 L206 38 L232 54 Q218 61 206 54 Q194 61 180 54 Z"
        fill={isDay ? "#FFFFFF" : "#DCEBFF"}
        stroke="#1F1B16"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Rolling Uttarakhand valley hills */}
      <path
        d="M-10 114 Q85 68 175 98 Q285 64 430 106 L430 118 L-10 118 Z"
        fill={isDay ? "#57CC99" : "#2D7A5E"}
        stroke="#1F1B16"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Genuine 5-second lightweight fully-pixelated valley splash screen!
 * Shows Sun in daytime, Moon + stars at nighttime, and funny playful "Ta'allum" title.
 */
export function PixelValleySplash({
  onFinish,
  durationMs = 5000,
}: {
  onFinish: () => void;
  durationMs?: number;
}) {
  const isDay = useIsDaytime();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);
      if (elapsed >= durationMs) {
        clearInterval(interval);
        onFinish();
      }
    }, 60);
    return () => clearInterval(interval);
  }, [durationMs, onFinish]);

  const loadingLine =
    progress < 34
      ? "Waking up Dai..."
      : progress < 70
      ? "Polishing sunglasses..."
      : "Opening Uttarakhand valley...";

  const funnyLetters: { ch: string; color: string; tilt: string; delay: string }[] = [
    { ch: "T", color: "#FFD166", tilt: "-rotate-6", delay: "0ms" },
    { ch: "a", color: "#FF9F7A", tilt: "rotate-6", delay: "80ms" },
    { ch: "'", color: "#FFFFFF", tilt: "-rotate-12", delay: "120ms" },
    { ch: "a", color: "#7CE8B2", tilt: "-rotate-3", delay: "160ms" },
    { ch: "l", color: "#7DD3FC", tilt: "rotate-6", delay: "220ms" },
    { ch: "l", color: "#F9A8D4", tilt: "-rotate-6", delay: "280ms" },
    { ch: "u", color: "#FDE047", tilt: "rotate-3", delay: "340ms" },
    { ch: "m", color: "#A5F3FC", tilt: "-rotate-4", delay: "400ms" },
  ];

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center sm:py-4 sm:px-3">
      <div className="w-full max-w-md min-h-dvh sm:min-h-[820px] sm:max-h-[920px] sm:sketch-card sm:blob-frame overflow-hidden relative flex flex-col items-center justify-between">
        {/* FULLY PIXELATED VALLEY BACKGROUND (Crisp 40x64 pixel-art SVG, super lightweight) */}
        <svg
          viewBox="0 0 40 64"
          preserveAspectRatio="xMidYMid slice"
          shapeRendering="crispEdges"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          {/* Sky bands */}
          {isDay ? (
            <>
              <rect x="0" y="0" width="40" height="14" fill="#60B6FF" />
              <rect x="0" y="14" width="40" height="12" fill="#8ED0FF" />
              <rect x="0" y="26" width="40" height="12" fill="#C7EBFF" />
              <rect x="0" y="38" width="40" height="26" fill="#E9F9FF" />

              {/* Chunky Pixel Sun */}
              <rect x="29" y="5" width="6" height="6" fill="#FFD166" />
              <rect x="30" y="6" width="4" height="4" fill="#FFF3B0" />
              <rect x="31" y="3" width="2" height="1" fill="#FFD166" />
              <rect x="31" y="12" width="2" height="1" fill="#FFD166" />
              <rect x="27" y="7" width="1" height="2" fill="#FFD166" />
              <rect x="36" y="7" width="1" height="2" fill="#FFD166" />

              {/* Simple Pixel Clouds */}
              <rect x="4" y="8" width="9" height="2" fill="#FFFFFF" />
              <rect x="6" y="6" width="5" height="2" fill="#FFFFFF" />
              <rect x="17" y="13" width="7" height="2" fill="#FFFFFF" />
              <rect x="19" y="11" width="3" height="2" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <rect x="0" y="0" width="40" height="16" fill="#0F172A" />
              <rect x="0" y="16" width="40" height="14" fill="#1E2952" />
              <rect x="0" y="30" width="40" height="34" fill="#2A3B6E" />

              {/* Chunky Pixel Crescent Moon */}
              <rect x="29" y="5" width="5" height="6" fill="#FEF08A" />
              <rect x="32" y="6" width="2" height="4" fill="#0F172A" />
              <rect x="30" y="4" width="3" height="1" fill="#FEF08A" />
              <rect x="30" y="11" width="3" height="1" fill="#FEF08A" />

              {/* Twinkling Pixel Stars */}
              <rect x="5" y="5" width="1" height="1" fill="#FEF08A" />
              <rect x="12" y="9" width="1" height="1" fill="#FFFFFF" />
              <rect x="19" y="4" width="1" height="1" fill="#FEF08A" />
              <rect x="23" y="13" width="1" height="1" fill="#FFFFFF" />
              <rect x="8" y="17" width="1" height="1" fill="#FFFFFF" />
              <rect x="35" y="16" width="1" height="1" fill="#FEF08A" />
            </>
          )}

          {/* Far Pixel Blue Mountain Range */}
          <rect x="14" y="29" width="12" height="14" fill={isDay ? "#3B82F6" : "#243B73"} />
          <rect x="16" y="26" width="8" height="3" fill={isDay ? "#3B82F6" : "#243B73"} />
          <rect x="18" y="23" width="4" height="3" fill={isDay ? "#FFFFFF" : "#CBD5E1"} />
          <rect x="17" y="25" width="6" height="2" fill={isDay ? "#E0F2FE" : "#CBD5E1"} />

          {/* Left Pixel Mountain */}
          <rect x="0" y="34" width="15" height="16" fill={isDay ? "#2563EB" : "#1E3A5F"} />
          <rect x="2" y="31" width="10" height="3" fill={isDay ? "#2563EB" : "#1E3A5F"} />
          <rect x="5" y="29" width="4" height="2" fill={isDay ? "#E0F2FE" : "#94A3B8"} />

          {/* Right Pixel Mountain */}
          <rect x="25" y="33" width="15" height="17" fill={isDay ? "#2563EB" : "#1E3A5F"} />
          <rect x="28" y="30" width="10" height="3" fill={isDay ? "#2563EB" : "#1E3A5F"} />
          <rect x="31" y="28" width="4" height="2" fill={isDay ? "#E0F2FE" : "#94A3B8"} />

          {/* Pixel Valley Slopes forming a V-valley */}
          <rect x="0" y="42" width="16" height="22" fill={isDay ? "#22C55E" : "#14532D"} />
          <rect x="24" y="42" width="16" height="22" fill={isDay ? "#22C55E" : "#14532D"} />
          <rect x="0" y="46" width="20" height="18" fill={isDay ? "#16A34A" : "#166534"} />
          <rect x="20" y="46" width="20" height="18" fill={isDay ? "#16A34A" : "#166534"} />
          <rect x="0" y="51" width="40" height="13" fill={isDay ? "#15803D" : "#0F3D22"} />

          {/* Winding Pixel Stream down the middle of the valley */}
          <rect x="19" y="44" width="2" height="4" fill={isDay ? "#60A5FA" : "#3B82F6"} />
          <rect x="18" y="48" width="3" height="4" fill={isDay ? "#60A5FA" : "#3B82F6"} />
          <rect x="19" y="52" width="4" height="5" fill={isDay ? "#93C5FD" : "#60A5FA"} />
          <rect x="17" y="57" width="6" height="7" fill={isDay ? "#93C5FD" : "#60A5FA"} />

          {/* Simple Pixel Pine Trees on valley sides */}
          <rect x="4" y="46" width="2" height="4" fill={isDay ? "#0F5132" : "#052E16"} />
          <rect x="3" y="48" width="4" height="2" fill={isDay ? "#0F5132" : "#052E16"} />
          <rect x="33" y="45" width="2" height="4" fill={isDay ? "#0F5132" : "#052E16"} />
          <rect x="32" y="47" width="4" height="2" fill={isDay ? "#0F5132" : "#052E16"} />
        </svg>

        {/* Top Day/Night tiny badge */}
        <div className="relative z-10 pt-6">
          <span className="px-3 py-1 rounded-full bg-[#FFFDF6]/90 border-[2.5px] border-[#1F1B16] shadow-[3px_3px_0px_#1F1B16] text-xs font-extrabold text-[#1F1B16]">
            {isDay ? "☀️ Pahad Day Mode" : "🌙 Pahad Night Mode"}
          </span>
        </div>

        {/* Center: Funny Bouncy "Ta'allum" Title + Mt. Dai Mascot */}
        <div className="relative z-10 flex flex-col items-center gap-4 px-5 text-center">
          {/* Funny tilted comic letters */}
          <div className="flex items-end justify-center gap-1 select-none">
            {funnyLetters.map((item, idx) => (
              <span
                key={idx}
                style={{
                  backgroundColor: item.color,
                  animationDelay: item.delay,
                }}
                className={`inline-block px-2 py-1 rounded-2xl border-[3px] border-[#1F1B16] shadow-[3px_4px_0px_#1F1B16] text-2xl sm:text-3xl font-extrabold text-[#1F1B16] animate-bounce ${item.tilt}`}
              >
                {item.ch}
              </span>
            ))}
          </div>

          <div className="bg-[#FFFDF6]/95 border-[3.5px] border-[#1F1B16] shadow-[6px_6px_0px_#1F1B16] rounded-[30px] px-5 py-3 flex flex-col items-center">
            <MtDaiMascot state="idle" size={118} />
            <span className="text-base font-extrabold text-[#1F1B16] leading-tight">
              Dai — Tumhara English Bro!
            </span>
            <span className="text-[10px] font-bold tracking-wide text-[#6B5B45] mt-0.5">
              Mt. Dai
            </span>
          </div>
        </div>

        {/* Bottom: Genuine 5-second chunky progress bar */}
        <div className="relative z-10 w-full px-6 pb-8 space-y-2">
          <div className="w-full h-5 rounded-full bg-[#FFFDF6] border-[3px] border-[#1F1B16] shadow-[3px_3px_0px_#1F1B16] overflow-hidden p-0.5">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-[#FFD166] transition-all duration-75"
            />
          </div>
          <div className="flex items-center justify-between text-xs font-extrabold px-1">
            <span className="bg-[#FFFDF6]/90 border-2 border-[#1F1B16] px-2.5 py-0.5 rounded-full text-[#1F1B16]">
              {loadingLine}
            </span>
            <span className="bg-[#FFFDF6]/90 border-2 border-[#1F1B16] px-2.5 py-0.5 rounded-full text-[#1F1B16]">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Cute chunky hand-drawn sound bars for active voice feedback.
 */
export function CartoonWaveBars({
  active,
  level,
  color = "#3B9EFF",
}: {
  active: boolean;
  level: number;
  color?: string;
}) {
  const weights = [0.45, 0.8, 1, 0.75, 0.5];
  return (
    <div className="flex items-center justify-center gap-1.5 h-6" aria-hidden="true">
      {weights.map((w, i) => {
        const height = active
          ? Math.max(8, Math.round(10 + level * 18 * w + (i % 2) * 4))
          : 7;
        return (
          <span
            key={i}
            style={{ height: `${height}px`, backgroundColor: color }}
            className="w-2 rounded-full transition-all duration-100 border-[1.5px] border-[#1F1B16]"
          />
        );
      })}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { VoiceState } from "@/hooks/useVoiceEngine";

/**
 * Simple Day (6:00–17:59) vs Night (18:00–5:59) check.
 */
export function useIsDaytime(): boolean {
  const [isDay, setIsDay] = useState(true);
  useEffect(() => {
    const check = () => {
      const hour = new Date().getHours();
      setIsDay(hour >= 6 && hour < 18);
    };
    check();
    const timer = setInterval(check, 60_000);
    return () => clearInterval(timer);
  }, []);
  return isDay;
}

/**
 * Pixel-Art Blue Mountain Mascot: "Dai" (Mt. Dai — elder brother in Pahadi)
 * Crisp 32x26 pixel grid: Himalayan blue ridges, dripping snow cap, cool pixel sunglasses & smile!
 */
export function MtDaiMascot({
  state,
  size = 96,
}: {
  state: VoiceState;
  size?: number;
}) {
  // 32 cols x 26 rows pixel art map
  // . = transparent, K = #1F1B16 outline/frame, B = #3B9EFF main blue,
  // L = #7CC4FF light blue highlight, D = #1D6FD8 shadow blue,
  // W = #FFFFFF bright snow, S = #C8ECFF snow shadow,
  // G = #2D3138 dark sunglass lens, H = #E2E8F0 lens shine,
  // P = #FF7F6B open speaking mouth, Y = #FFD166 thought dot
  const baseRows = [
    "................................", // 0
    "................................", // 1
    "...............KK...............", // 2
    "..............KWWK..............", // 3
    ".............KWWWSK.............", // 4
    "............KWWWWSSK............", // 5
    "...........KWWWWWSSSK...........", // 6
    "..........KWWWWWWSWSSK..........", // 7
    ".........KWWKWWWSKWSSSK.........", // 8
    "........KLLBKKWWKKBBDDDK........", // 9
    ".......KLLBBBBKKBBBBDDDDK.......", // 10
    "......KLLBBBBBBBBBBBBDDDDK......", // 11
    ".....KKKKKKKKKKKKKKKKKKKKKK.....", // 12 <- Sunglasses top bar
    ".....KHKGGHGGGK..KGGHGGGKHK.....", // 13 <- Studs + lenses
    ".....KKGGHGGGGKKKKGGHGGGGKK.....", // 14
    ".....K.KGHGGGKBBBBKGHGGGK.K.....", // 15
    "....KLL.KKKKKBBBBBBKKKKKDDDK....", // 16
    "...KLLBBBBBBBBBBBBBBBBBBDDDDK...", // 17
    "...KLLBBKBBBBBBBBBBBBBBKDDDDK...", // 18
    "..KLLBBKBBBBKBBBBBBKBBBBKDDDDK..", // 19 <- Smile corners (idle)
    "..KLLBKBBBBBBKKKKKKBBBBBBKDDDK..", // 20 <- Smile curve (idle)
    ".KLLBBBBBBBBBBBBBBBBBBBBBBDDDDK.", // 21
    ".KLLBBBBBBBBBBBBBBBBBBBBBBBDDDK.", // 22
    "KLLLLBBBBBBBBBBBBBBBBBBBBBBDDDDK", // 23
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.", // 24
    "................................", // 25
  ];

  // Dynamic facial expression adjustments per voiceState
  const rows = [...baseRows];
  if (state === "speaking") {
    rows[19] = "..KLLBBKBBBBKKKKKKKKBBBBKDDDDK..";
    rows[20] = "..KLLBKBBBBBKPPPPPPKBBBBBKDDDK..";
    rows[21] = ".KLLBBBBBBBBBKKKKKKBBBBBBBDDDDK.";
  } else if (state === "thinking") {
    rows[3] = "..............KWWK........KK....";
    rows[4] = ".............KWWWSK......KYYK...";
    rows[5] = "............KWWWWSSK......KK....";
    rows[7] = "..........KWWWWWWSWSSK..KK......";
    rows[19] = "..KLLBBKBBBBBBBBBBBBBBBBKDDDDK..";
    rows[20] = "..KLLBKBBBBBBBKKKKBBBBBBBKDDDK..";
  } else if (state === "listening") {
    // Extra bright sparkle pixels on sunglass lenses
    rows[13] = ".....KHKGHHGGGK..KGHHGGGKHK.....";
    rows[14] = ".....KKGHHGGGGKKKKGHHGGGGKK.....";
  }

  const palette: Record<string, string> = {
    K: "#1F1B16",
    B: "#3B9EFF",
    L: "#7CC4FF",
    D: "#1D6FD8",
    W: "#FFFFFF",
    S: "#C8ECFF",
    G: "#2D3138",
    H: "#F8FAFC",
    P: "#FF7F6B",
    Y: "#FFD166",
  };

  return (
    <svg
      width={size}
      height={Math.round((size * 26) / 32)}
      viewBox="0 0 32 26"
      shapeRendering="crispEdges"
      className={state === "idle" ? "animate-float" : ""}
      style={{ imageRendering: "pixelated" }}
      aria-label="Dai pixel mountain mascot"
    >
      {rows.map((row, y) =>
        row.split("").map((ch, x) => {
          const fill = palette[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        })
      )}
    </svg>
  );
}

/**
 * Enhanced 1:1 Pixel-Art Himalayan Valley Banner:
 * Daytime (6 AM - 6 PM) = pixel Sun version (/valley-day.jpg)
 * Nighttime (6 PM - 6 AM) = starry pixel Moon version (/valley-night.jpg)
 */
export function HimalayanBackdrop({ isDay }: { isDay: boolean }) {
  return (
    <img
      src={isDay ? "/valley-day.jpg" : "/valley-night.jpg"}
      alt={isDay ? "Daytime pixel-art Himalayan mountains with sun" : "Nighttime pixel-art Himalayan mountains with moon"}
      className="w-full h-32 object-cover object-[center_42%] pointer-events-none select-none block"
      style={{ imageRendering: "pixelated" }}
    />
  );
}

/**
 * Genuine 5-second lightweight pixel-art valley splash screen!
 * Shows /valley-day.jpg (Sun) in daytime and /valley-night.jpg (Moon + stars) at nighttime.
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
        {/* Crisp 1:1 Pixel-Art Himalayan Valley (Day Sun / Night Moon) */}
        <img
          src={isDay ? "/valley-day.jpg" : "/valley-night.jpg"}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          style={{ imageRendering: "pixelated" }}
        />

        {/* Clean top spacer — the pixel Sun/Moon already shows day or night visually */}
        <div className="h-8 shrink-0" aria-hidden="true" />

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

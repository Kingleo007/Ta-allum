import { DialectMode, SessionPointer, WeakWordEntry } from "./types";

export const WEAK_WORD_RETENTION_DAYS = 5;
export const WEAK_WORD_MASTERY_TARGET = 2; // Remove automatically once answered right twice!

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function keyFor(userId: string, suffix: string): string {
  const safe = (userId || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
  return `taallum_u_${safe}_${suffix}`;
}

export function loadWeakWords(userId = "guest"): WeakWordEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const k = keyFor(userId, "tough_words_v1");
    const raw =
      window.localStorage.getItem(k) ||
      (userId === "guest" ? window.localStorage.getItem("taallum_weak_words_v1") : null);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WeakWordEntry[];
    const now = Date.now();
    const active = parsed.filter((w) => w && w.word && (!w.expiresAt || w.expiresAt > now));
    if (active.length !== parsed.length) {
      window.localStorage.setItem(k, JSON.stringify(active));
    }
    return active;
  } catch {
    return [];
  }
}

export function saveWeakWords(words: WeakWordEntry[], userId = "guest"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(userId, "tough_words_v1"), JSON.stringify(words));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadMasteredCount(userId = "guest"): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(keyFor(userId, "mastered_count_v1"));
    return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

export function incrementMasteredCount(by: number, userId = "guest"): number {
  const next = loadMasteredCount(userId) + by;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(keyFor(userId, "mastered_count_v1"), String(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function mergeWeakWordsUpdate(
  current: WeakWordEntry[],
  options: {
    toAdd?: {
      word: string;
      phonetic: string;
      hindiMeaning: string;
      exampleSentence: string;
      source: string;
    }[];
    progressed?: string[];
    mastered?: string[];
  },
  userId = "guest"
): { updated: WeakWordEntry[]; newlyRemoved: string[] } {
  const now = Date.now();
  const map = new Map<string, WeakWordEntry>();
  const newlyRemoved: string[] = [];

  for (const item of current) {
    if (!item.expiresAt || item.expiresAt > now) {
      map.set(item.word.toLowerCase(), { ...item });
    }
  }

  for (const add of options.toAdd ?? []) {
    const key = add.word.trim().toLowerCase();
    if (!key) continue;
    const existing = map.get(key);
    if (existing) {
      existing.mistakesCount += 1;
      existing.correctStreak = 0;
      existing.lastPracticedAt = now;
      existing.expiresAt = now + WEAK_WORD_RETENTION_DAYS * MS_PER_DAY;
    } else {
      map.set(key, {
        word: add.word.trim(),
        phonetic: add.phonetic || add.word.trim(),
        hindiMeaning: add.hindiMeaning || "practice word",
        exampleSentence: add.exampleSentence || "",
        source: add.source || "Practice",
        addedAt: now,
        lastPracticedAt: now,
        correctStreak: 0,
        mistakesCount: 1,
        expiresAt: now + WEAK_WORD_RETENTION_DAYS * MS_PER_DAY,
      });
    }
  }

  for (const rawWord of options.progressed ?? []) {
    const key = rawWord.trim().toLowerCase();
    const existing = map.get(key);
    if (!existing) continue;
    existing.correctStreak += 1;
    existing.lastPracticedAt = now;
    if (existing.correctStreak >= WEAK_WORD_MASTERY_TARGET) {
      map.delete(key);
      newlyRemoved.push(existing.word);
    }
  }

  for (const rawWord of options.mastered ?? []) {
    const key = rawWord.trim().toLowerCase();
    const existing = map.get(key);
    if (existing) {
      map.delete(key);
      if (!newlyRemoved.includes(existing.word)) {
        newlyRemoved.push(existing.word);
      }
    }
  }

  const updated = Array.from(map.values()).sort((a, b) => b.lastPracticedAt - a.lastPracticedAt);
  saveWeakWords(updated, userId);
  if (newlyRemoved.length > 0) {
    incrementMasteredCount(newlyRemoved.length, userId);
  }
  return { updated, newlyRemoved };
}

export function removeWeakWordManually(
  current: WeakWordEntry[],
  word: string,
  userId = "guest"
): WeakWordEntry[] {
  const key = word.trim().toLowerCase();
  const updated = current.filter((w) => w.word.toLowerCase() !== key);
  saveWeakWords(updated, userId);
  return updated;
}

export function getDaysRemaining(entry: WeakWordEntry): number {
  const diff = entry.expiresAt - Date.now();
  return Math.max(1, Math.ceil(diff / MS_PER_DAY));
}

export function saveSessionPointer(pointer: SessionPointer, userId = "guest"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(userId, "session_v1"), JSON.stringify(pointer));
  } catch {
    // ignore
  }
}

export function loadSessionPointer(userId = "guest"): SessionPointer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(keyFor(userId, "session_v1"));
    return raw ? (JSON.parse(raw) as SessionPointer) : null;
  } catch {
    return null;
  }
}

export function saveDialectPreference(dialect: DialectMode, userId = "guest"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(userId, "dialect_v1"), dialect);
  } catch {
    // ignore
  }
}

export function loadDialectPreference(userId = "guest"): DialectMode {
  if (typeof window === "undefined") return "garhwali";
  try {
    const raw = window.localStorage.getItem(keyFor(userId, "dialect_v1"));
    if (raw === "hindi" || raw === "garhwali" || raw === "kumaoni") {
      return raw;
    }
    return "garhwali";
  } catch {
    return "garhwali";
  }
}

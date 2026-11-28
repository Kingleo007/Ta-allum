import fs from "fs";
import path from "path";
import { hashPin, SessionUser, UserRole, verifyPin } from "./auth";

export interface StoredUserRecord extends SessionUser {
  pinHash: string;
  createdAt: number;
  demoHint?: string; // Shown only for pre-seeded demo accounts
}

export interface TeacherNote {
  id: string;
  title: string;
  wordOfTheDay: string;
  hindiTip: string;
  voicePrompt: string;
  authorName: string;
  createdAt: number;
}

interface PersistedData {
  users: StoredUserRecord[];
  teacherNotes: TeacherNote[];
}

const DATA_FILE = path.join("/tmp", "taallum-auth-store.json");

let memoryStore: PersistedData | null = null;

function createSeedData(): PersistedData {
  const now = Date.now();
  return {
    users: [
      {
        id: "student-rohan",
        name: "Rohan",
        role: "student",
        className: "Class 10",
        district: "Pauri Garhwal",
        pinHash: hashPin("1234"),
        createdAt: now,
        demoHint: "1234",
      },
      {
        id: "student-kavita",
        name: "Kavita",
        role: "student",
        className: "Class 12",
        district: "Almora",
        pinHash: hashPin("2222"),
        createdAt: now,
        demoHint: "2222",
      },
      {
        id: "teacher-rawat",
        name: "Ms. Rawat",
        role: "teacher",
        className: "GIC Pauri",
        district: "Pauri Garhwal",
        pinHash: hashPin("9999"),
        createdAt: now,
        demoHint: "9999",
      },
    ],
    teacherNotes: [
      {
        id: "note-ubse-1",
        title: "Class 10 Monday Unit Test",
        wordOfTheDay: "hailstorm",
        hindiTip:
          "Chapter 1 'A Letter to God' ke 3 words revise kar lena: crest, hailstorm, irony.",
        voicePrompt: "Class 10 Chapter 1 A Letter to God simple Hindi mein samjhao",
        authorName: "Ms. Rawat (GIC Pauri)",
        createdAt: now,
      },
    ],
  };
}

function loadStore(): PersistedData {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as PersistedData;
      if (Array.isArray(parsed.users) && Array.isArray(parsed.teacherNotes)) {
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch {
    // Fall back to fresh seed store
  }
  memoryStore = createSeedData();
  saveStore(memoryStore);
  return memoryStore;
}

function saveStore(data: PersistedData): void {
  memoryStore = data;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore read-only filesystem errors gracefully
  }
}

export function listPublicProfiles(): {
  id: string;
  name: string;
  role: UserRole;
  className: string;
  district: string;
  demoHint?: string;
}[] {
  const store = loadStore();
  return store.users.map((u) => ({
    id: u.id,
    name: u.name,
    role: u.role,
    className: u.className,
    district: u.district,
    demoHint: u.demoHint,
  }));
}

export function authenticateUser(name: string, pin: string): SessionUser | null {
  const store = loadStore();
  const norm = name.trim().toLowerCase();
  const record = store.users.find((u) => u.name.trim().toLowerCase() === norm);
  if (!record) return null;
  if (!verifyPin(pin.trim(), record.pinHash)) return null;
  return {
    id: record.id,
    name: record.name,
    role: record.role,
    className: record.className,
    district: record.district,
  };
}

export function registerStudentProfile(input: {
  name: string;
  className: string;
  district: string;
  pin: string;
}): { user?: SessionUser; error?: string } {
  const cleanName = input.name.trim().slice(0, 32);
  const cleanPin = input.pin.trim();
  const cleanClass = (input.className || "Class 10").trim().slice(0, 24);
  const cleanDistrict = (input.district || "Uttarakhand").trim().slice(0, 32);

  if (cleanName.length < 2) {
    return { error: "Please enter a name (at least 2 letters)." };
  }
  if (!/^\d{4}$/.test(cleanPin)) {
    return { error: "PIN must be exactly 4 digits (e.g. 4567)." };
  }

  const store = loadStore();
  const exists = store.users.some(
    (u) => u.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (exists) {
    return { error: "A profile with this name already exists. Please sign in instead!" };
  }

  // Self-registration strictly creates a 'student' role (prevents privilege escalation!)
  const newUser: StoredUserRecord = {
    id: `student-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    name: cleanName,
    role: "student",
    className: cleanClass,
    district: cleanDistrict,
    pinHash: hashPin(cleanPin),
    createdAt: Date.now(),
  };

  store.users.push(newUser);
  saveStore(store);

  return {
    user: {
      id: newUser.id,
      name: newUser.name,
      role: newUser.role,
      className: newUser.className,
      district: newUser.district,
    },
  };
}

export function getTeacherNotes(): TeacherNote[] {
  return loadStore().teacherNotes;
}

export function addTeacherNote(input: {
  title: string;
  wordOfTheDay: string;
  hindiTip: string;
  authorName: string;
}): TeacherNote {
  const store = loadStore();
  const note: TeacherNote = {
    id: `note-${Date.now().toString(36)}`,
    title: input.title.trim().slice(0, 80),
    wordOfTheDay: input.wordOfTheDay.trim().slice(0, 40),
    hindiTip: input.hindiTip.trim().slice(0, 240),
    voicePrompt: `Aaj teacher ka word '${input.wordOfTheDay.trim()}' aur topic '${input.title.trim()}' simple Hindi mein samjhao`,
    authorName: input.authorName,
    createdAt: Date.now(),
  };
  store.teacherNotes = [note, ...store.teacherNotes].slice(0, 12);
  saveStore(store);
  return note;
}

export function deleteTeacherNote(noteId: string): boolean {
  const store = loadStore();
  const before = store.teacherNotes.length;
  store.teacherNotes = store.teacherNotes.filter((n) => n.id !== noteId);
  if (store.teacherNotes.length !== before) {
    saveStore(store);
    return true;
  }
  return false;
}

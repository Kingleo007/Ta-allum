"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  GraduationCap,
  Lock,
  LogOut,
  Mic,
  Plus,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
} from "lucide-react";
import { SessionUser, UserRole } from "@/lib/auth";
import { TeacherNote } from "@/lib/store";

export interface PublicProfileSummary {
  id: string;
  name: string;
  role: UserRole;
  className: string;
  district: string;
  demoHint?: string;
}

interface ProfileDrawerProps {
  currentUser: SessionUser | null;
  profiles: PublicProfileSummary[];
  teacherNotes: TeacherNote[];
  onAuthChanged: (user: SessionUser | null) => void;
  onRefreshData: () => void;
  onPracticeNote: (voicePrompt: string) => void;
}

export default function ProfileDrawer({
  currentUser,
  profiles,
  teacherNotes,
  onAuthChanged,
  onRefreshData,
  onPracticeNote,
}: ProfileDrawerProps) {
  const [tab, setTab] = useState<"switch" | "register">("switch");
  const [selectedName, setSelectedName] = useState(profiles[0]?.name || "Rohan");
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Register student form
  const [newName, setNewName] = useState("");
  const [newClass, setNewClass] = useState("Class 10");
  const [newDistrict, setNewDistrict] = useState("Pauri Garhwal");
  const [newPin, setNewPin] = useState("");

  // Teacher-only publish form
  const [noteTitle, setNoteTitle] = useState("");
  const [noteWord, setNoteWord] = useState("");
  const [noteTip, setNoteTip] = useState("");
  const [noteStatus, setNoteStatus] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: selectedName, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Sign in failed");
        return;
      }
      setPin("");
      setAuthSuccess(`Welcome back, ${data.user.name}! Your personal progress is loaded.`);
      onAuthChanged(data.user);
      onRefreshData();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          className: newClass,
          district: newDistrict,
          pin: newPin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Could not create profile");
        return;
      }
      setNewName("");
      setNewPin("");
      setAuthSuccess(`Profile created for ${data.user.name}! Signed in as Student.`);
      onAuthChanged(data.user);
      onRefreshData();
    } catch {
      setAuthError("Network error while creating profile.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    onAuthChanged(null);
    setAuthSuccess("Switched back to Guest mode.");
  };

  const handlePublishNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoteStatus(null);
    try {
      const res = await fetch("/api/teacher/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: noteTitle,
          wordOfTheDay: noteWord,
          hindiTip: noteTip,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNoteStatus(data.error || "Not authorized");
        return;
      }
      setNoteTitle("");
      setNoteWord("");
      setNoteTip("");
      setNoteStatus("Published to all students!");
      onRefreshData();
    } catch {
      setNoteStatus("Could not publish right now.");
    }
  };

  const handleDeleteNote = async (id: string) => {
    await fetch(`/api/teacher/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => {});
    onRefreshData();
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Current Signed-In Status Card */}
      <div
        className={`p-3.5 rounded-2xl sketch-card-sm flex items-center justify-between gap-3 ${
          currentUser?.role === "teacher"
            ? "bg-[#E9D5FF]"
            : currentUser
            ? "bg-[#CCFBF1]"
            : "bg-[#FEF9C3]"
        }`}
      >
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {currentUser?.role === "teacher" ? (
              <ShieldCheck className="w-4 h-4 stroke-[2.6] text-[#5B21B6]" />
            ) : (
              <User className="w-4 h-4 stroke-[2.6] text-[#1F1B16]" />
            )}
            <span className="text-sm font-extrabold text-[#1F1B16]">
              {currentUser ? currentUser.name : "Guest Student"}
            </span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FFFDF6] border-2 border-[#1F1B16]">
              {currentUser ? currentUser.role : "Guest"}
            </span>
          </div>
          <p className="font-bold text-[#4A3B22]">
            {currentUser
              ? `${currentUser.className} · ${currentUser.district} (Private Tough Words active)`
              : "Shared phone? Sign in below so each sibling keeps their own Tough Words!"}
          </p>
        </div>

        {currentUser && (
          <button
            onClick={handleLogout}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFFDF6] text-[#1F1B16] font-extrabold flex items-center gap-1 sketch-btn cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 stroke-[2.6]" />
            Exit
          </button>
        )}
      </div>

      {authError && (
        <div className="p-2.5 rounded-2xl bg-[#FECACA] border-2 border-[#1F1B16] font-extrabold text-[#7F1D1D]">
          {authError}
        </div>
      )}
      {authSuccess && (
        <div className="p-2.5 rounded-2xl bg-[#80ED99] border-2 border-[#1F1B16] font-extrabold text-[#1F1B16] flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 stroke-[2.6]" />
          <span>{authSuccess}</span>
        </div>
      )}

      {/* Switch Profile vs Create New Student */}
      <div className="p-3.5 rounded-2xl bg-[#FFFFFF] sketch-card-sm space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              setTab("switch");
              setAuthError(null);
            }}
            className={`py-2 rounded-xl font-extrabold sketch-btn cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === "switch" ? "bg-[#FFD166]" : "bg-[#FFFDF6] text-[#5C4D3C]"
            }`}
          >
            <Lock className="w-3.5 h-3.5 stroke-[2.6]" />
            Switch / Sign In
          </button>
          <button
            onClick={() => {
              setTab("register");
              setAuthError(null);
            }}
            className={`py-2 rounded-xl font-extrabold sketch-btn cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === "register" ? "bg-[#57CC99]" : "bg-[#FFFDF6] text-[#5C4D3C]"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 stroke-[2.6]" />
            New Student
          </button>
        </div>

        {tab === "switch" ? (
          <form onSubmit={handleLogin} className="space-y-3">
            <div className="space-y-1.5">
              <div className="font-extrabold text-[#1F1B16]">
                Pick a Profile on This Phone:
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {profiles.map((p) => {
                  const chosen = selectedName.toLowerCase() === p.name.toLowerCase();
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => {
                        setSelectedName(p.name);
                        setAuthError(null);
                      }}
                      className={`text-left px-3 py-2 rounded-xl border-2 border-[#1F1B16] flex items-center justify-between gap-2 cursor-pointer transition ${
                        chosen
                          ? p.role === "teacher"
                            ? "bg-[#E9D5FF] shadow-[2px_2px_0px_#1F1B16]"
                            : "bg-[#BAE6FD] shadow-[2px_2px_0px_#1F1B16]"
                          : "bg-[#FFFDF6] hover:bg-[#FFF4D2]"
                      }`}
                    >
                      <div>
                        <span className="font-extrabold text-[#1F1B16]">{p.name}</span>
                        <span className="text-[11px] font-bold text-[#5C4D3C] ml-1.5">
                          ({p.className})
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {p.demoHint && (
                          <span className="text-[10px] font-bold text-[#5C4D3C] bg-[#FFFDF6] border border-[#1F1B16]/50 px-1.5 py-0.5 rounded-md">
                            PIN: {p.demoHint}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border border-[#1F1B16] ${
                            p.role === "teacher" ? "bg-[#C4B5FD]" : "bg-[#B7F4D8]"
                          }`}
                        >
                          {p.role}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder={`4-digit PIN for ${selectedName}`}
                className="flex-1 bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] rounded-xl px-3 py-2 text-xs font-extrabold text-[#1F1B16] tracking-widest placeholder:tracking-normal placeholder:font-bold focus:outline-none focus:bg-[#FFF9DB]"
              />
              <button
                type="submit"
                disabled={busy || pin.length !== 4}
                className="px-4 py-2 rounded-xl bg-[#FFD166] disabled:opacity-50 text-[#1F1B16] font-extrabold sketch-btn cursor-pointer"
              >
                {busy ? "..." : "Unlock"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Student Name (e.g. Amit)"
              required
              className="w-full bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] rounded-xl px-3 py-2 font-bold text-[#1F1B16] focus:outline-none focus:bg-[#FFF9DB]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                className="bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] rounded-xl px-2.5 py-2 font-bold text-[#1F1B16]"
              >
                <option>Class 9</option>
                <option>Class 10</option>
                <option>Class 11</option>
                <option>Class 12</option>
              </select>
              <input
                type="text"
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                placeholder="District (e.g. Chamoli)"
                className="bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] rounded-xl px-2.5 py-2 font-bold text-[#1F1B16]"
              />
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
              placeholder="Choose a 4-digit PIN (e.g. 4567)"
              required
              className="w-full bg-[#FFFDF6] border-[2.5px] border-[#1F1B16] rounded-xl px-3 py-2 font-extrabold text-[#1F1B16] focus:outline-none focus:bg-[#FFF9DB]"
            />
            <button
              type="submit"
              disabled={busy || newPin.length !== 4 || newName.trim().length < 2}
              className="w-full py-2.5 rounded-xl bg-[#57CC99] disabled:opacity-50 text-[#1F1B16] font-extrabold sketch-btn cursor-pointer"
            >
              {busy ? "Creating..." : "Create Student Profile"}
            </button>
          </form>
        )}
      </div>

      {/* GIC TEACHER BOARD (Demonstrates Role-Based Authorization!) */}
      <div className="p-3.5 rounded-2xl bg-[#F3E8FF] sketch-card-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="font-extrabold text-[#1F1B16] flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 stroke-[2.6] text-[#5B21B6]" />
            <span>GIC Teacher Board</span>
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFFDF6] border-2 border-[#1F1B16]">
            {currentUser?.role === "teacher" ? "Teacher Edit Unlocked" : "Read-Only (Student)"}
          </span>
        </div>

        {/* Teacher-only authoring panel */}
        {currentUser?.role === "teacher" ? (
          <form onSubmit={handlePublishNote} className="space-y-2 p-2.5 rounded-xl bg-[#FFFDF6] border-2 border-[#1F1B16]">
            <div className="font-extrabold text-[#5B21B6] flex items-center gap-1">
              <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
              Post New Class Word / Assignment (Teacher Only)
            </div>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Title (e.g. Class 10 Ch 2 Revision)"
              required
              className="w-full bg-[#FFFDF6] border-2 border-[#1F1B16] rounded-lg px-2.5 py-1.5 font-bold text-[#1F1B16]"
            />
            <input
              type="text"
              value={noteWord}
              onChange={(e) => setNoteWord(e.target.value)}
              placeholder="Word of the Day (e.g. apartheid)"
              required
              className="w-full bg-[#FFFDF6] border-2 border-[#1F1B16] rounded-lg px-2.5 py-1.5 font-bold text-[#1F1B16]"
            />
            <input
              type="text"
              value={noteTip}
              onChange={(e) => setNoteTip(e.target.value)}
              placeholder="Short Hindi note for students..."
              className="w-full bg-[#FFFDF6] border-2 border-[#1F1B16] rounded-lg px-2.5 py-1.5 font-bold text-[#1F1B16]"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#C4B5FD] text-[#1F1B16] font-extrabold sketch-btn cursor-pointer"
            >
              Publish to Class
            </button>
            {noteStatus && (
              <p className="text-[11px] font-extrabold text-[#0E7C5B]">{noteStatus}</p>
            )}
          </form>
        ) : (
          <p className="text-[11px] font-bold text-[#4C1D95]">
            Students can practice teacher words below. Sign in as <strong>Ms. Rawat (PIN 9999)</strong> to unlock teacher publishing (server-enforced RBAC).
          </p>
        )}

        {/* Assignments list */}
        <div className="space-y-2">
          {teacherNotes.map((note) => (
            <div
              key={note.id}
              className="p-2.5 rounded-xl bg-[#FFFDF6] border-2 border-[#1F1B16] space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-extrabold text-[#1F1B16]">{note.title}</div>
                  <div className="text-[11px] font-bold text-[#5C4D3C]">
                    Word: <span className="text-[#0E7C5B] font-extrabold">{note.wordOfTheDay}</span> · by {note.authorName}
                  </div>
                </div>
                {currentUser?.role === "teacher" && (
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    aria-label="Delete assignment"
                    className="p-1 rounded-lg bg-[#FECACA] border border-[#1F1B16] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3 stroke-[2.6]" />
                  </button>
                )}
              </div>
              <p className="text-[11px] font-bold text-[#4A3B22]">{note.hindiTip}</p>
              <button
                onClick={() => onPracticeNote(note.voicePrompt)}
                className="px-2.5 py-1 rounded-full bg-[#B7F4D8] border-2 border-[#1F1B16] text-[11px] font-extrabold text-[#1F1B16] flex items-center gap-1 cursor-pointer hover:bg-[#80ED99]"
              >
                <Mic className="w-3 h-3 stroke-[2.8]" />
                Practice this with Dai
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

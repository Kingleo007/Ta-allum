# Ta'allum

A voice-first, eyes-free English learning buddy (**Dai**) built for rural Uttarakhand government school students (UBSE Classes 9–12).

## Purpose
Many hill-district students walk 3–6 km daily to Government Inter Colleges, share a basic family Android phone (no laptop), and struggle with English comprehension and speaking due to scarce English teachers and zero local coaching.

## Aim
Turn daily walk and chore time into judgment-free, spoken English practice—explained simply in everyday Hindi with a warm Garhwali or Kumaoni touch.

## Features
- **Voice-First Conversation + Live Captions:** Speak naturally with **Dai** (powered by Gemini 3.1 Flash Lite & Gemini 3.8 Orus male voice) with synced Hinglish/Hindi captions.
- **5 Learning Modes:** Real UBSE Class 10 *First Flight* chapters, Daily Words, Speaking Practice, Easy Grammar, and **Tough Words** (saved locally for 5 days and auto-removed once mastered).
- **Shared-Phone Profiles & Teacher Board (RBAC):** Opens directly with no login wall; siblings on one phone can switch profiles via 4-digit PIN (`Rohan: 1234`, `Kavita: 2222`), and teachers (`Ms. Rawat: 9999`) can post class words.
- **Zero-Key & Offline Ready:** Starts with zero API keys using a Built-In Keyless UBSE Tutor Engine and handles discontinuous 4G along mountain routes.

## Quick Start (Docker — No Keys Needed)

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) in **Google Chrome**.

## Local Development

```bash
npm install
cp .env.example .env.local   # Optional: add API_KEY , note: tested only GEMINI_API_KEY
npm run dev
```

# Ta'allum (ता'ल्लुम) — Voice-First English Buddy for Rural Uttarakhand

Voice-first, eyes-free English tutor PWA with **Dai** (*Mt. Dai* — a friendly blue Pahadi mountain buddy) built for rural Uttarakhand government school students (UBSE Classes 9–12) who walk 3–6 km daily over mountain trails and share basic Android phones rather than owning laptops.

## Why Voice Comes First
1. **Hands-free & eyes-free:** Students walking narrow mountain trails or doing evening chores cannot stare at a phone screen or type.
2. **Oral language confidence:** Overcoming fear of English requires hearing natural human speech and practicing speaking aloud privately — explained in simple everyday Hindi with an optional Garhwali or Kumaoni touch.

## Core Features
- **5-Second Pixel-Art Uttarakhand Valley Splash:** Lightweight pixelated valley with **daytime Sun** and **nighttime Moon + stars** before greeting the student.
- **Voice-First Spontaneous Conversation + Live Hinglish Captions:** Dai speaks first using a single locked human male voice (**Gemini 3.8 Flash Lite TTS · `Orus`**) while captions reveal word-by-word in **Hinglish** or **हिंदी**.
- **5 Learning Modes:**
  1. **Class Study (Real UBSE Class 10 *First Flight* Syllabus):** *A Letter to God*, *Nelson Mandela: Long Walk to Freedom*, *Two Stories About Flying*, *From the Diary of Anne Frank*.
  2. **Daily English Words:** Exam, everyday, and Uttarakhand-life vocabulary packs with phonetic breakdowns.
  3. **Speaking Practice:** Real-life scenarios (Self-Introduction, Village & School Life, Polite Help/Directions).
  4. **Grammar Made Easy:** Practical fixes for past vs. present tense, `is/am/are/was/were`, and common spoken slips.
  5. **Tough Words (Need Practice):** Struggled words save locally per student for 5 days and **automatically remove themselves** once mastered (2 correct spoken recalls).
- **Zero-Key Shared-Phone Auth & Role-Based Authorization (RBAC):**
  - **No blocking login wall** — opens directly to Dai for instant use.
  - **Shared Family Phone Profiles:** Siblings on one family Android phone sign in with a 4-digit PIN (`scrypt`-hashed + HMAC-signed `HttpOnly` session cookies) to keep isolated Tough Words and progress.
  - **GIC Teacher Board (RBAC):** Authenticated `teacher` accounts can publish/delete class words and assignments (`POST`/`DELETE /api/teacher/notes`), while guests/students get read-only access (`401`/`403` server-enforced).
  - **Demo Accounts:** Student `Rohan` (PIN `1234`), Student `Kavita` (PIN `2222`), Teacher `Ms. Rawat` (PIN `9999`), or create any new student profile.
- **Zero-Key & Discontinuous 4G Resilience:** Boots cleanly with **zero `.env` / zero secret keys** using the Built-In Keyless UBSE Tutor Engine and offline device voice fallback, plus an in-app **Simulate 4G Valley Blind Spot** toggle.

## Quick Start with Docker (Zero Keys Required)

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) in **Google Chrome** (recommended for full Web Speech API voice support).

> **No `.env` file or secret keys are required to start or use the app.** When `GEMINI_API_KEY` is not set, Ta'allum boots directly into Built-In Keyless Voice Mode and works end-to-end. You can also optionally paste a Gemini API key inside the in-app Settings drawer for live Gemini AI + `Gemini 3.8 Orus` male voice without restarting Docker.

## Local Development

```bash
npm install
cp .env.example .env.local   # Optional: add your GEMINI_API_KEY
npm run dev
```

## Environment Variables (`.env.example`)
| Variable | Required? | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional | Free-tier Google Gemini API key for live AI tutoring & Gemini 3.8 Orus voice. Runs in Keyless Mode if omitted. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.1-flash-lite`. |
| `AUTH_SECRET` | Optional | HMAC secret for `HttpOnly` session cookies (has safe zero-key fallback for local Docker). |

## Tech Stack
- **Frontend & PWA:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Voice Pipeline:** Web Speech API (`en-IN` / `hi-IN` STT) + Web Audio API noise suppression & live waveform + Gemini 3.8 Flash Lite TTS (`Orus`) with offline device fallback
- **AI Engine:** Google Gemini 3.1 Flash Lite REST API + Built-In Offline/Keyless UBSE Tutor Engine
- **Auth & RBAC:** Native Node `crypto` (`scrypt` PIN hashing + HMAC-SHA256 `HttpOnly` session cookies)
- **Container:** Hardened multi-stage `node:22-alpine` (`0C / 0H / 0M / 0L` Docker Scout verified) + `docker-compose.yml`

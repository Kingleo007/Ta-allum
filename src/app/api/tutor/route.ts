import { NextRequest, NextResponse } from "next/server";
import { runGeminiTutor } from "@/lib/geminiTutor";
import { runLocalTutor } from "@/lib/localTutor";
import { TutorApiRequest } from "@/lib/types";

export const maxDuration = 30;

function getConfiguredServerKey(): string {
  const raw = (process.env.GEMINI_API_KEY || "").trim();
  if (!raw || raw === "your_gemini_api_key_here") return "";
  return raw;
}

export async function GET() {
  const serverKey = getConfiguredServerKey();
  const model = (process.env.GEMINI_MODEL || "gemini-3.1-flash-lite").trim();
  return NextResponse.json({
    ok: true,
    geminiConfigured: Boolean(serverKey),
    model,
    fallbackMode: "Built-In Keyless Voice Tutor (UBSE Offline Engine)",
  });
}

export async function POST(request: NextRequest) {
  let body: TutorApiRequest;
  try {
    body = (await request.json()) as TutorApiRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const headerKey = (request.headers.get("x-gemini-key") || "").trim();
  const activeKey = body.forceKeyless
    ? ""
    : headerKey || getConfiguredServerKey();
  const model = (process.env.GEMINI_MODEL || "gemini-3.1-flash-lite").trim();

  if (activeKey) {
    try {
      const aiResponse = await runGeminiTutor(body, activeKey, model);
      return NextResponse.json(aiResponse);
    } catch (err) {
      // Graceful fallback — app NEVER crashes if Gemini key is invalid, rate-limited, or network drops
      const fallback = runLocalTutor(body);
      const reason =
        err instanceof Error ? err.message : "Gemini temporarily unavailable";
      return NextResponse.json({
        ...fallback,
        fallbackReason: `Switched to Built-In Keyless Mode (${reason.slice(0, 90)})`,
      });
    }
  }

  // Zero-key / offline-ready default: runs smoothly out of the box on docker compose up
  const localResponse = runLocalTutor(body);
  return NextResponse.json({
    ...localResponse,
    fallbackReason: body.forceKeyless
      ? "Keyless Mode enabled by user"
      : "GEMINI_API_KEY not set — running Built-In Keyless Mode",
  });
}

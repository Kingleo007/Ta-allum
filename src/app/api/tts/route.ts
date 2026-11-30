import { NextRequest, NextResponse } from "next/server";
import { prepareTextForHindiMaleTTS } from "@/lib/hindiSpeech";

export const runtime = "nodejs";
export const maxDuration = 30;

interface TtsCacheEntry {
  buffer: Buffer;
  contentType: string;
}

const audioCache = new Map<string, TtsCacheEntry>();
const MAX_CACHE_ENTRIES = 50;

function setCache(key: string, entry: TtsCacheEntry) {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, entry);
}

function pcm24kToWav(pcmBuffer: Buffer): Buffer {
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

/**
 * Single locked expressive male voice: Gemini 3.8 Flash Lite TTS (Orus)
 */
async function synthesizeWithGeminiOrus(
  speechText: string,
  apiKey: string,
  slow: boolean
): Promise<{ buffer: Buffer; contentType: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const pacingInstruction = slow
    ? "Speak slowly, very clearly, and warmly like a patient Indian elder brother teaching pronunciation — pause gently between words"
    : "Speak naturally, casually, and warmly like a real friendly young Indian elder brother from Uttarakhand chatting with a smile — never stiff or robotic";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${pacingInstruction}. Speak ONLY the message below:\n${speechText}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Orus" },
            },
          },
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini TTS HTTP ${res.status}`);
    }

    const data = await res.json();
    const inlineData = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio: string | undefined = inlineData?.data;
    const mimeType: string = inlineData?.mimeType || "audio/wav";

    if (!base64Audio) {
      throw new Error("No audio data in Gemini TTS response");
    }

    const rawBytes = Buffer.from(base64Audio, "base64");
    if (
      mimeType.toLowerCase().includes("wav") ||
      rawBytes.slice(0, 4).toString("ascii") === "RIFF"
    ) {
      return { buffer: rawBytes, contentType: "audio/wav" };
    }
    return { buffer: pcm24kToWav(rawBytes), contentType: "audio/wav" };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  let body: { text?: string; rate?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const rawText = (body.text || "").trim().slice(0, 750);
  if (!rawText) {
    return NextResponse.json({ error: "Empty text" }, { status: 400 });
  }

  const headerKey = (request.headers.get("x-gemini-key") || "").trim();
  const serverKey = (process.env.GEMINI_API_KEY || "").trim();
  const activeKey =
    headerKey ||
    (serverKey && serverKey !== "your_gemini_api_key_here" ? serverKey : "");

  if (!activeKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not set — using offline device voice" },
      { status: 503 }
    );
  }

  const rate = typeof body.rate === "number" ? body.rate : 0.94;
  const isSlow = rate <= 0.8;
  const speechText = prepareTextForHindiMaleTTS(rawText, false);
  const cacheKey = `gemini-orus|${isSlow ? "slow" : "normal"}|${speechText}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    return new NextResponse(new Uint8Array(cached.buffer), {
      status: 200,
      headers: {
        "Content-Type": cached.contentType,
        "X-Taallum-Voice": "Dai (Gemini 3.8 Orus)",
        "Cache-Control": "no-store",
      },
    });
  }

  try {
    const { buffer, contentType } = await synthesizeWithGeminiOrus(
      speechText,
      activeKey,
      isSlow
    );
    setCache(cacheKey, { buffer, contentType });
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Taallum-Voice": "Dai (Gemini 3.8 Orus)",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gemini TTS unavailable";
    return NextResponse.json(
      { error: "Gemini 3.8 TTS unavailable", detail: msg },
      { status: 503 }
    );
  }
}

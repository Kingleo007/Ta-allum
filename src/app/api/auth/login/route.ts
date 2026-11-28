import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, getSessionCookieOptions } from "@/lib/auth";
import { authenticateUser } from "@/lib/store";

export async function POST(request: NextRequest) {
  let body: { name?: string; pin?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const pin = (body.pin || "").trim();

  if (!name || !pin) {
    return NextResponse.json(
      { error: "Please enter both your name and 4-digit PIN." },
      { status: 400 }
    );
  }

  const user = authenticateUser(name, pin);
  if (!user) {
    return NextResponse.json(
      { error: "Name ya 4-digit PIN galat hai. Dobara try karo!" },
      { status: 401 }
    );
  }

  const token = createSessionToken(user);
  const response = NextResponse.json({ ok: true, user });
  response.cookies.set({
    ...getSessionCookieOptions(request),
    value: token,
  });
  return response;
}

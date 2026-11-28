import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, getSessionCookieOptions } from "@/lib/auth";
import { registerStudentProfile } from "@/lib/store";

export async function POST(request: NextRequest) {
  let body: {
    name?: string;
    className?: string;
    district?: string;
    pin?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { user, error } = registerStudentProfile({
    name: body.name || "",
    className: body.className || "Class 10",
    district: body.district || "Uttarakhand",
    pin: body.pin || "",
  });

  if (error || !user) {
    return NextResponse.json({ error: error || "Could not create profile" }, { status: 400 });
  }

  const token = createSessionToken(user);
  const response = NextResponse.json({ ok: true, user }, { status: 201 });
  response.cookies.set({
    ...getSessionCookieOptions(request),
    value: token,
  });
  return response;
}

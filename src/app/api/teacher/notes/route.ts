import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { addTeacherNote, deleteTeacherNote, getTeacherNotes } from "@/lib/store";

/**
 * GET /api/teacher/notes — Public/Student read access to GIC teacher assignments & word of the day.
 */
export async function GET() {
  return NextResponse.json({ notes: getTeacherNotes() });
}

/**
 * POST /api/teacher/notes — Role-Based Authorization (STRICTLY teacher role only!)
 */
export async function POST(request: NextRequest) {
  const user = getSessionFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in as a Teacher." },
      { status: 401 }
    );
  }
  if (user.role !== "teacher") {
    return NextResponse.json(
      { error: "Forbidden: Only authorized Teachers can post class assignments." },
      { status: 403 }
    );
  }

  let body: { title?: string; wordOfTheDay?: string; hindiTip?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.title?.trim() || !body.wordOfTheDay?.trim()) {
    return NextResponse.json(
      { error: "Please provide both a title and a Word of the Day." },
      { status: 400 }
    );
  }

  const note = addTeacherNote({
    title: body.title,
    wordOfTheDay: body.wordOfTheDay,
    hindiTip: body.hindiTip || `Practice '${body.wordOfTheDay.trim()}' aloud with Dai!`,
    authorName: `${user.name} (${user.className})`,
  });

  return NextResponse.json({ ok: true, note }, { status: 201 });
}

/**
 * DELETE /api/teacher/notes?id=... — Role-Based Authorization (STRICTLY teacher role only!)
 */
export async function DELETE(request: NextRequest) {
  const user = getSessionFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "teacher") {
    return NextResponse.json(
      { error: "Forbidden: Only authorized Teachers can remove assignments." },
      { status: 403 }
    );
  }

  const id = request.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Missing note id" }, { status: 400 });
  }

  const removed = deleteTeacherNote(id);
  return NextResponse.json({ ok: removed });
}

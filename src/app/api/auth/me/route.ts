import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { listPublicProfiles } from "@/lib/store";

export async function GET(request: NextRequest) {
  const user = getSessionFromRequest(request);
  const profiles = listPublicProfiles();
  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    profiles,
  });
}

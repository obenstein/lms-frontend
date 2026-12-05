import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { isTeacher } from "@/lib/teacher";

// One device per student account: called once by each newly signed-in
// browser (components/single-session-guard.tsx). Every other active session
// of the same student is revoked, so the older device is signed out within
// about a minute, when its session token next refreshes. The newest sign-in
// always wins, so a student is never locked out.
//
// Set SINGLE_DEVICE_LOGIN=off to turn this off. The teacher is never limited.
export async function POST() {
  const { userId, sessionId } = await auth();
  if (!userId || !sessionId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  if (process.env.SINGLE_DEVICE_LOGIN === "off" || isTeacher(userId)) {
    return NextResponse.json({ revoked: 0 });
  }

  try {
    const client = await clerkClient();
    const { data: sessions } = await client.sessions.getSessionList({ userId, status: "active", limit: 100 });
    const others = sessions.filter((s) => s.id !== sessionId);
    await Promise.all(others.map((s) => client.sessions.revokeSession(s.id)));
    return NextResponse.json({ revoked: others.length });
  } catch (error) {
    console.error("[SINGLE_SESSION_ERROR]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

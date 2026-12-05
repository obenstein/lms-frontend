import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import LiveSessionModel from "@/lib/models/live-session-model";

const DAY_MS = 24 * 60 * 60 * 1000;

// The signed-in student's own live sessions that are still ahead or happened
// in the last day. Used by the sidebar's "Live Sessions" badge, which polls it
// once a minute, so it returns only what the badge needs.
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const sessions = await LiveSessionModel.find(
      { invitees: userId, startTime: { $gte: new Date(Date.now() - DAY_MS) } },
      { startTime: 1, durationMinutes: 1 }
    )
      .sort({ startTime: 1 })
      .limit(20)
      .lean();

    return NextResponse.json(
      sessions.map((s) => ({
        _id: String(s._id),
        startTime: s.startTime,
        durationMinutes: s.durationMinutes ?? null,
      })),
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[LIVE_SESSIONS_GET_ERROR]", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

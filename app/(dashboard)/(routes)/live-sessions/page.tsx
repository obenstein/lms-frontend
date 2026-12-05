import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getLiveSessionsByStudent } from "@/lib/queries";
import { LiveSessionsList, type StudentLiveSession } from "./_components/live-sessions-list";

export default async function LiveSessionsPage() {
  const { userId } = await auth();
  if (!userId) return redirect("/sign-in");

  // Only sessions the teacher invited this student to (invitees contains them).
  const raw = (await getLiveSessionsByStudent(userId)) as unknown as StudentLiveSession[];
  const sessions = raw.map((s) => ({
    _id: String(s._id),
    title: s.title,
    description: s.description ?? "",
    startTime: String(s.startTime),
    durationMinutes: s.durationMinutes ?? null,
    joinLink: s.joinLink,
  }));

  return (
    <div className="min-h-full p-4 sm:p-6 bg-[#F0F9FF]">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800">Live Sessions</h1>
          <p className="mt-1 text-base text-slate-600">
            Your live classes with your teacher. Join from here when it&apos;s time.
          </p>
        </div>
        <LiveSessionsList sessions={sessions} />
      </div>
    </div>
  );
}

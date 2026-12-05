"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, ExternalLink, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEFAULT_SESSION_MINUTES, formatStartsIn, getLiveStatus, type LiveStatus } from "@/lib/live-session-status";

export interface StudentLiveSession {
  _id: string;
  title: string;
  description: string;
  startTime: string;
  durationMinutes: number | null;
  joinLink: string;
}

const PAST_SHOWN = 5;

const toJoinUrl = (link: string) => (/^https?:\/\//i.test(link) ? link : `https://${link}`);

// Times are shown in the student's own time zone (this runs in the browser).
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

const StatusPill = ({ status }: { status: LiveStatus }) => {
  if (status.kind === "live")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-700">
        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> Live now
      </span>
    );
  if (status.kind === "starting-soon")
    return (
      <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">
        {formatStartsIn(status.minutesUntilStart)}
      </span>
    );
  if (status.kind === "upcoming")
    return <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-700">Upcoming</span>;
  return <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-600">Ended</span>;
};

const SessionCard = ({ session, status }: { session: StudentLiveSession; status: LiveStatus }) => {
  const ended = status.kind === "ended";
  const highlight = status.kind === "live" || status.kind === "starting-soon";

  return (
    <div
      className={cn(
        "rounded-3xl bg-white p-5 sm:p-6 border-2",
        status.kind === "live" ? "border-red-300 shadow-lg" : highlight ? "border-amber-300 shadow-md" : "border-slate-200",
        ended && "bg-white/70"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={cn("shrink-0 rounded-2xl p-3", ended ? "bg-slate-100 text-slate-400" : "bg-red-100 text-red-500")}>
            <Video className="h-6 w-6" aria-hidden />
          </div>
          <h3 className="min-w-0 text-lg sm:text-xl font-bold text-slate-800">{session.title}</h3>
        </div>
        <StatusPill status={status} />
      </div>

      {session.description && <p className="mt-3 text-base text-slate-600">{session.description}</p>}

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-base font-medium text-slate-600">
        <span className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-slate-400" aria-hidden />
          {formatDate(session.startTime)}
        </span>
        <span className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-400" aria-hidden />
          {formatTime(session.startTime)} · {session.durationMinutes ?? DEFAULT_SESSION_MINUTES} min
        </span>
      </div>

      {!ended && (
        <Button
          asChild
          size="lg"
          className={cn(
            "mt-5 w-full sm:w-auto rounded-xl font-bold",
            highlight ? "bg-red-600 hover:bg-red-700 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"
          )}
        >
          <a href={toJoinUrl(session.joinLink)} target="_blank" rel="noopener noreferrer">
            Join on Google Meet
            <ExternalLink className="ml-2 h-4 w-4" aria-hidden />
          </a>
        </Button>
      )}
    </div>
  );
};

export const LiveSessionsList = ({ sessions }: { sessions: StudentLiveSession[] }) => {
  // null until mounted, so the server render doesn't guess the student's clock.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const tick = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(tick);
  }, []);

  if (!now) return <div className="h-40 animate-pulse rounded-3xl bg-white/60" />;

  const withStatus = sessions.map((session) => ({
    session,
    status: getLiveStatus(session.startTime, session.durationMinutes, now),
  }));
  const time = (s: StudentLiveSession) => new Date(s.startTime).getTime();

  const current = withStatus
    .filter(({ status }) => status.kind !== "ended")
    .sort((a, b) => time(a.session) - time(b.session));
  const past = withStatus
    .filter(({ status }) => status.kind === "ended")
    .sort((a, b) => time(b.session) - time(a.session))
    .slice(0, PAST_SHOWN);

  if (sessions.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
        <p className="text-lg font-semibold text-slate-700">No live sessions yet</p>
        <p className="mt-1 text-base text-slate-500">When your teacher schedules one, it will show up here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Coming up</h2>
        {current.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-base text-slate-600 border-2 border-slate-200">
            Nothing scheduled right now. Check back later.
          </p>
        ) : (
          current.map(({ session, status }) => <SessionCard key={session._id} session={session} status={status} />)
        )}
      </section>

      {past.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">Past sessions</h2>
          {past.map(({ session, status }) => (
            <SessionCard key={session._id} session={session} status={status} />
          ))}
        </section>
      )}
    </div>
  );
};

"use client";

import { useEffect, useState } from "react";
import { formatStartsIn, pickBadgeStatus, type LiveStatus } from "@/lib/live-session-status";

type BadgeSession = { startTime: string; durationMinutes: number | null };

const REFETCH_MS = 5 * 60 * 1000; // sessions rarely change; refetch every 5 min
const TICK_MS = 30 * 1000; // recompute "Starts in N min" twice a minute

/** Fetches the student's sessions and works out the badge locally. */
export const useLiveBadgeStatus = (): LiveStatus | null => {
  const [sessions, setSessions] = useState<BadgeSession[]>([]);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/live-sessions", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as BadgeSession[];
        if (!cancelled) setSessions(data);
      } catch {
        // No badge is better than an error in the sidebar.
      }
    };

    load();
    setNow(new Date());
    const refetch = setInterval(load, REFETCH_MS);
    const tick = setInterval(() => setNow(new Date()), TICK_MS);
    const onFocus = () => {
      load();
      setNow(new Date());
    };
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      clearInterval(refetch);
      clearInterval(tick);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // `now` stays null until mounted, so server and client render the same.
  return now ? pickBadgeStatus(sessions, now) : null;
};

export const LiveSessionsBadge = ({ status }: { status: LiveStatus | null }) => {
  if (!status) return null;

  if (status.kind === "live") {
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-sm font-bold text-red-600">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
        </span>
        Live now
      </span>
    );
  }

  if (status.kind === "starting-soon") {
    return (
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-sm font-bold text-amber-800">
        {formatStartsIn(status.minutesUntilStart)}
      </span>
    );
  }

  return null;
};

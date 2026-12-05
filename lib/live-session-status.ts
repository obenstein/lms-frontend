// Pure helpers for a live session's status. No imports, so the Node test
// runner can load this file directly (see lib/live-session-status.test.mts).

/** Sessions saved before durations existed are treated as this long. */
export const DEFAULT_SESSION_MINUTES = 60;
/** The sidebar badge starts showing this long before a session. */
export const STARTING_SOON_WINDOW_MINUTES = 60;

const MINUTE_MS = 60 * 1000;

export type LiveStatus =
  | { kind: "upcoming"; minutesUntilStart: number }
  | { kind: "starting-soon"; minutesUntilStart: number }
  | { kind: "live"; minutesLeft: number }
  | { kind: "ended" };

export function getLiveStatus(
  startTime: string | Date,
  durationMinutes: number | null | undefined,
  now: Date = new Date()
): LiveStatus {
  const start = new Date(startTime).getTime();
  const minutes =
    durationMinutes && durationMinutes > 0 ? durationMinutes : DEFAULT_SESSION_MINUTES;
  const end = start + minutes * MINUTE_MS;
  const t = now.getTime();

  if (Number.isNaN(start) || t >= end) return { kind: "ended" };
  if (t >= start) return { kind: "live", minutesLeft: Math.ceil((end - t) / MINUTE_MS) };

  const minutesUntilStart = Math.ceil((start - t) / MINUTE_MS);
  return minutesUntilStart <= STARTING_SOON_WINDOW_MINUTES
    ? { kind: "starting-soon", minutesUntilStart }
    : { kind: "upcoming", minutesUntilStart };
}

/** "Starts in 25 min" / "Starts in 1 hr" — short enough for a sidebar badge. */
export function formatStartsIn(minutes: number): string {
  if (minutes <= 1) return "Starts in 1 min";
  if (minutes < 60) return `Starts in ${minutes} min`;
  return "Starts in 1 hr";
}

/**
 * The status that matters most for the sidebar badge across many sessions:
 * a live session wins, otherwise the soonest one starting within the hour.
 */
export function pickBadgeStatus(
  sessions: { startTime: string | Date; durationMinutes?: number | null }[],
  now: Date = new Date()
): LiveStatus | null {
  let soonest: LiveStatus | null = null;
  for (const session of sessions) {
    const status = getLiveStatus(session.startTime, session.durationMinutes, now);
    if (status.kind === "live") return status;
    if (
      status.kind === "starting-soon" &&
      (soonest === null ||
        (soonest.kind === "starting-soon" && status.minutesUntilStart < soonest.minutesUntilStart))
    ) {
      soonest = status;
    }
  }
  return soonest;
}

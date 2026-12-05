// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatStartsIn, getLiveStatus, pickBadgeStatus } from "./live-session-status.ts";

const start = new Date("2026-12-10T13:00:00Z");
const at = (minutesFromStart: number) => new Date(start.getTime() + minutesFromStart * 60_000);

test("more than an hour before: upcoming, no badge", () => {
  assert.equal(getLiveStatus(start, 60, at(-61)).kind, "upcoming");
  assert.equal(pickBadgeStatus([{ startTime: start }], at(-61)), null);
});

test("from one hour before: starting soon with minutes left", () => {
  assert.deepEqual(getLiveStatus(start, 60, at(-60)), { kind: "starting-soon", minutesUntilStart: 60 });
  assert.deepEqual(getLiveStatus(start, 60, at(-25)), { kind: "starting-soon", minutesUntilStart: 25 });
  assert.equal(formatStartsIn(25), "Starts in 25 min");
  assert.equal(formatStartsIn(60), "Starts in 1 hr");
});

test("partial minutes round up so it never says 0 min", () => {
  const s = getLiveStatus(start, 60, new Date(start.getTime() - 10_000));
  assert.deepEqual(s, { kind: "starting-soon", minutesUntilStart: 1 });
});

test("live from the start time until the end", () => {
  assert.equal(getLiveStatus(start, 90, at(0)).kind, "live");
  assert.equal(getLiveStatus(start, 90, at(89)).kind, "live");
  assert.equal(getLiveStatus(start, 90, at(90)).kind, "ended");
});

test("missing duration falls back to 60 minutes", () => {
  assert.equal(getLiveStatus(start, undefined, at(59)).kind, "live");
  assert.equal(getLiveStatus(start, null, at(60)).kind, "ended");
});

test("badge prefers a live session over one starting soon", () => {
  const other = new Date(start.getTime() + 30 * 60_000);
  const badge = pickBadgeStatus([{ startTime: other }, { startTime: start, durationMinutes: 60 }], at(5));
  assert.equal(badge?.kind, "live");
});

test("badge picks the soonest upcoming session", () => {
  const later = new Date(start.getTime() + 20 * 60_000);
  const badge = pickBadgeStatus([{ startTime: later }, { startTime: start }], at(-30));
  assert.deepEqual(badge, { kind: "starting-soon", minutesUntilStart: 30 });
});

test("invalid dates count as ended", () => {
  assert.equal(getLiveStatus("not a date", 60, at(0)).kind, "ended");
});

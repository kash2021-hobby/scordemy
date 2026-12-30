import { uniqueSeconds, type Span } from "../learning/watch/watch.logic";

const DAY_MS = 24 * 60 * 60 * 1000;
/** A pause longer than this starts a new watch session. */
export const WATCH_SESSION_GAP_MS = 30 * 60 * 1000;

export type WatchTick = {
  at: Date;
  videoId: string;
  startS: number;
  endS: number;
};

export function kolkataDay(at: Date): string {
  return at.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export function daysLeft(until: Date, now: Date): number {
  const untilDay = new Date(`${kolkataDay(until)}T00:00:00+05:30`).getTime();
  const today = new Date(`${kolkataDay(now)}T00:00:00+05:30`).getTime();
  return Math.round((untilDay - today) / DAY_MS);
}

export function outstandingAmount(totalFee: number, paid: number): number {
  return Math.max(0, totalFee - paid);
}

/** Score as a whole-number percent of the approved question count. */
export function mockPercent(score: number, questionCount: number): number | null {
  if (questionCount <= 0) return null;
  return Math.round((score / questionCount) * 100);
}

export function loginDaysInWindow(loginAts: Date[], now: Date, windowDays = 30): number {
  const start = new Date(`${kolkataDay(now)}T00:00:00+05:30`).getTime() - (windowDays - 1) * DAY_MS;
  const days = new Set<string>();
  for (const at of loginAts) {
    if (at.getTime() < start) continue;
    days.add(kolkataDay(at));
  }
  return days.size;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/**
 * Average watch-session length in seconds, from the raw interval posts.
 * Posts closer than 30 minutes belong to the same session. Each session's
 * length is the unique seconds watched in it (overlaps count once).
 * Returns null when the student has no watch intervals yet.
 */
export function averageSessionSeconds(ticks: WatchTick[], gapMs = WATCH_SESSION_GAP_MS): number | null {
  if (ticks.length === 0) return null;
  const sorted = [...ticks].sort((a, b) => a.at.getTime() - b.at.getTime());
  const sessions: WatchTick[][] = [];
  let current: WatchTick[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].at.getTime() - sorted[i - 1].at.getTime() > gapMs) {
      sessions.push(current);
      current = [sorted[i]];
    } else {
      current.push(sorted[i]);
    }
  }
  sessions.push(current);
  const lengths = sessions.map(sessionUniqueSeconds);
  const total = lengths.reduce((sum, value) => sum + value, 0);
  return Math.round(total / lengths.length);
}

function sessionUniqueSeconds(ticks: WatchTick[]): number {
  const byVideo = new Map<string, Span[]>();
  for (const tick of ticks) {
    const spans = byVideo.get(tick.videoId) ?? [];
    spans.push([tick.startS, tick.endS]);
    byVideo.set(tick.videoId, spans);
  }
  let total = 0;
  for (const spans of byVideo.values()) {
    const durationS = spans.reduce((max, [, end]) => Math.max(max, end), 0);
    total += uniqueSeconds(spans, durationS);
  }
  return total;
}

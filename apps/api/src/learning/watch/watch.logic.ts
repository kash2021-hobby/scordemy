/**
 * Handbook 6.3 — the client posts watch intervals every ~10 s: [[start, end], …].
 * The server merges overlaps into unique seconds, then derives the fraction and
 * the resume position.
 */

export type Span = [number, number];
/** A span the caller must not mutate. */
type ReadonlySpan = readonly [number, number];

/** Sort by start, sweep-merge overlaps/touches, clip everything to [0, durationS]. */
export function mergeSpans(spans: ReadonlyArray<ReadonlySpan>, durationS: number): Span[] {
  const clipped = spans
    .map(([start, end]) => [Math.max(0, Math.floor(start)), Math.max(0, Math.floor(end))] as Span)
    .filter(([start, end]) => start < end && start < durationS)
    .map(([start, end]) => [start, Math.min(end, durationS)] as Span)
    .sort((a, b) => a[0] - b[0]);
  if (clipped.length === 0) return [];
  const merged: Span[] = [[clipped[0][0], clipped[0][1]]];
  for (let i = 1; i < clipped.length; i += 1) {
    const [start, end] = clipped[i];
    const [prevStart, prevEnd] = merged[merged.length - 1];
    if (start <= prevEnd) {
      if (end > prevEnd) merged[merged.length - 1] = [prevStart, end];
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

/** | ⋃ intervals | — unique seconds of watched video, counting each second once. */
export function uniqueSeconds(spans: ReadonlyArray<ReadonlySpan>, durationS: number): number {
  const total = mergeSpans(spans, durationS).reduce((sum, [a, b]) => sum + (b - a), 0);
  return Math.min(total, Math.max(0, durationS));
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** India is UTC+5:30 all year, so a fixed offset gives the calendar day. */
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;
/** Watch time a day needs before it counts towards the streak. */
export const STREAK_MIN_SECONDS = 5 * 60;

/**
 * Consecutive India days with at least five minutes of watch time. Each second
 * of a video counts once per day. Today only adds to the streak once it
 * qualifies; until then the streak stands at yesterday's count.
 */
export function watchStreakDays(
  ticks: ReadonlyArray<{ at: Date; videoId: string; startS: number; endS: number }>,
  now: Date,
  minSeconds = STREAK_MIN_SECONDS,
): number {
  const dayOf = (at: Date) => Math.floor((at.getTime() + INDIA_OFFSET_MS) / DAY_MS);
  const days = new Map<number, Map<string, Span[]>>();
  for (const tick of ticks) {
    const day = dayOf(tick.at);
    const videos = days.get(day) ?? new Map<string, Span[]>();
    const spans = videos.get(tick.videoId) ?? [];
    spans.push([tick.startS, tick.endS]);
    videos.set(tick.videoId, spans);
    days.set(day, videos);
  }
  const qualifies = (day: number) => {
    let total = 0;
    for (const spans of days.get(day)?.values() ?? []) {
      total += uniqueSeconds(spans, Number.MAX_SAFE_INTEGER);
    }
    return total >= minSeconds;
  };
  const today = dayOf(now);
  let day = qualifies(today) ? today : today - 1;
  let streak = 0;
  while (qualifies(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

/**
 * Progress row after a batch. `all` is the whole watch history for the video
 * (stored rows + this batch), so a resend or overlap never inflates the count.
 * The resume position is the deepest point reached, monotonic across calls.
 */
export function applyIntervals(
  prevLastPosS: number,
  all: ReadonlyArray<ReadonlySpan>,
  durationS: number,
): { uniqueSeconds: number; fraction: number; lastPosS: number } {
  const merged = mergeSpans(all, durationS);
  const total = Math.min(
    merged.reduce((sum, [a, b]) => sum + (b - a), 0),
    Math.max(0, durationS),
  );
  const deepest = merged.length > 0 ? merged[merged.length - 1][1] : 0;
  const safeDuration = Math.max(0, durationS);
  return {
    uniqueSeconds: total,
    fraction: safeDuration > 0 ? Math.min(1, total / safeDuration) : 0,
    lastPosS: Math.min(Math.max(prevLastPosS, deepest), safeDuration),
  };
}

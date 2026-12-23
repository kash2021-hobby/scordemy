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

/**
 * Q01a — youtubeId is returned only after a live grant, and never for a
 * still-locked timeline video. List/timeline payloads omit it; the player
 * open route is the only student place that may include it.
 */
export function youtubeIdIfEntitled(opts: {
  hasAccess: boolean;
  locked: boolean;
  youtubeId: string;
}): string | undefined {
  if (!opts.hasAccess || opts.locked) return undefined;
  return opts.youtubeId;
}

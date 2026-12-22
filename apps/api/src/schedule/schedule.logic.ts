export const CLASH_WINDOW_MS = 90 * 60 * 1000;

/** Same teacher cannot have two events whose start times are less than 90 minutes apart. */
export function teacherClashes(startsAt: Date, otherStarts: Date[]): boolean {
  return otherStarts.some((other) => Math.abs(other.getTime() - startsAt.getTime()) < CLASH_WINDOW_MS);
}

export function parseTopics(input: string[] | string | undefined): string[] {
  const raw = Array.isArray(input) ? input : (input ?? "").split(",");
  return raw.map((topic) => topic.trim()).filter(Boolean);
}

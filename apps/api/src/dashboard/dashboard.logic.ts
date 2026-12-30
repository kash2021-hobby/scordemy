const DAY_MS = 24 * 60 * 60 * 1000;

export function kolkataDay(at: Date): string {
  return at.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export function kolkataDayStart(at: Date): Date {
  return new Date(`${kolkataDay(at)}T00:00:00+05:30`);
}

export function kolkataWeekStart(at: Date): Date {
  const start = kolkataDayStart(at);
  const weekday = new Date(`${kolkataDay(at)}T12:00:00+05:30`).getUTCDay();
  const mondayOffset = weekday === 0 ? 6 : weekday - 1;
  return new Date(start.getTime() - mondayOffset * DAY_MS);
}

export function addDays(at: Date, days: number): Date {
  return new Date(at.getTime() + days * DAY_MS);
}

export function newPaidThisWeek(firstPaidAt: Date[], weekStart: Date, weekEnd: Date): number {
  return firstPaidAt.filter((at) => at.getTime() >= weekStart.getTime() && at.getTime() < weekEnd.getTime()).length;
}

/** Score as a percentage of the approved question count. Null when the mock has no questions. */
export function scorePercent(score: number, questionCount: number): number | null {
  if (questionCount <= 0) return null;
  return (score / questionCount) * 100;
}

/**
 * A submitted attempt is below threshold only when the mock has a pass mark.
 * Null pass_mark means there is no percentage to miss (docs/decisions.md).
 */
export function isBelowThreshold(score: number, questionCount: number, passMark: number | null): boolean {
  if (passMark == null) return false;
  const percent = scorePercent(score, questionCount);
  if (percent == null) return false;
  return percent < passMark;
}

export type SubmittedAttempt = {
  userId: string;
  mockId: string;
  submittedAt: Date;
};

/** Keep the latest submitted attempt for each student and mock. */
export function latestAttempts<T extends SubmittedAttempt>(rows: T[]): T[] {
  const latest = new Map<string, T>();
  for (const row of rows) {
    const key = `${row.userId}:${row.mockId}`;
    const current = latest.get(key);
    if (!current || row.submittedAt > current.submittedAt) latest.set(key, row);
  }
  return [...latest.values()];
}

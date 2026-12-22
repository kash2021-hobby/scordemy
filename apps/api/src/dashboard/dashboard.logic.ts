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

const DAY_MS = 24 * 60 * 60 * 1000;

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

export const EXPIRY_JOB_MS = 15 * 60 * 1000;
export const REMINDER_7D_MS = 7 * 24 * 60 * 60 * 1000;
export const REMINDER_1D_MS = 24 * 60 * 60 * 1000;

export type ReminderKind = "access_expiry_7d" | "access_expiry_1d";

export function reminderKind(until: Date, now: Date): ReminderKind | null {
  const left = until.getTime() - now.getTime();
  if (left <= 0) return null;
  if (left <= REMINDER_1D_MS) return "access_expiry_1d";
  if (left <= REMINDER_7D_MS) return "access_expiry_7d";
  return null;
}

export function grantIsLive(until: Date, revokedAt: Date | null, now: Date): boolean {
  return revokedAt === null && now.getTime() <= until.getTime();
}

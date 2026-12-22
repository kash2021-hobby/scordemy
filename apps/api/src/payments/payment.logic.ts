import { createHmac, timingSafeEqual } from "node:crypto";

export const STATUS_JOB_MS = 24 * 60 * 60 * 1000;

export type InstalmentStatusName = "due" | "paid" | "overdue";

export function kolkataDay(now: Date): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export function instalmentStatus(dueDate: Date, paid: boolean, now: Date): InstalmentStatusName {
  if (paid) return "paid";
  const due = dueDate.toISOString().slice(0, 10);
  return due < kolkataDay(now) ? "overdue" : "due";
}

export function outstandingAmount(totalFee: number, paid: number): number {
  return Math.max(0, totalFee - paid);
}

export function modeLabel(method: string | undefined): string {
  const value = (method ?? "").toLowerCase();
  if (value === "upi") return "UPI";
  if (value === "card") return "Card";
  if (value === "netbanking" || value === "netbank") return "Netbank";
  if (!value) return "Razorpay";
  return method ?? "Razorpay";
}

export function webhookSignatureValid(rawBody: Buffer, signature: string, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const left = Buffer.from(expected, "utf8");
  const right = Buffer.from(signature, "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

/** End of the due date in Asia/Kolkata, stored as a UTC instant. */
export function endOfKolkataDay(day: string): Date {
  return new Date(`${day}T18:29:59.999Z`);
}

export function accessUntilAfterPayment(opts: {
  now: Date;
  liveUntil: Date | null;
  nextDueDay: string | null;
}): Date {
  const candidates = [opts.liveUntil, opts.nextDueDay ? endOfKolkataDay(opts.nextDueDay) : null].filter(
    (value): value is Date => value instanceof Date,
  );
  if (candidates.length === 0) {
    const year = new Date(opts.now);
    year.setUTCFullYear(year.getUTCFullYear() + 1);
    return year;
  }
  return new Date(Math.max(...candidates.map((value) => value.getTime()), opts.now.getTime() + 24 * 60 * 60 * 1000));
}

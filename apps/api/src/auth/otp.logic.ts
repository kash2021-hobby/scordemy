export const OTP_WINDOW_MS = 10 * 60 * 1000;
export const OTP_MAX_SENDS = 3;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_LOCK_MS = 15 * 60 * 1000;
export const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_RESEND_MS = 30 * 1000;
export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type SendDecision =
  | { ok: true }
  | { ok: false; code: "OTP_RATE_LIMITED" | "OTP_RESEND_WAIT"; message: string };

export function decideSend(
  sendsInWindow: number,
  lastSentAt: Date | null,
  now: Date,
): SendDecision {
  if (sendsInWindow >= OTP_MAX_SENDS) {
    return {
      ok: false,
      code: "OTP_RATE_LIMITED",
      message: "Too many codes. Wait 10 minutes.",
    };
  }
  if (lastSentAt && now.getTime() - lastSentAt.getTime() < OTP_RESEND_MS) {
    return {
      ok: false,
      code: "OTP_RESEND_WAIT",
      message: "Wait 30 seconds before resending.",
    };
  }
  return { ok: true };
}

export function lockAfterFailure(attemptsAfter: number, now: Date): Date | null {
  if (attemptsAfter >= OTP_MAX_ATTEMPTS) {
    return new Date(now.getTime() + OTP_LOCK_MS);
  }
  return null;
}

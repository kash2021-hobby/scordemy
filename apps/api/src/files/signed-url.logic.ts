import { createHmac, timingSafeEqual } from "node:crypto";

export const FILE_URL_TTL_SECONDS = 600;

export function fileSignature(fileId: string, userId: string, exp: number, secret: string): string {
  return createHmac("sha256", secret).update(`${fileId}.${userId}.${exp}`).digest("hex");
}

export function fileUrlValid(
  fileId: string,
  userId: string,
  exp: number,
  signature: string,
  secret: string,
  nowSeconds: number,
): boolean {
  if (!Number.isFinite(exp) || exp < nowSeconds) return false;
  const expected = fileSignature(fileId, userId, exp, secret);
  const left = Buffer.from(expected, "hex");
  const right = Buffer.from(signature, "hex");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function watermarkLabel(phone: string, at: Date): string {
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(at);
  return `${phone} · ${date}`;
}

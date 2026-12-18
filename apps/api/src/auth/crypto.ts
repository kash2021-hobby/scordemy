import { createHash, randomBytes, randomInt } from "node:crypto";

export function hashSecret(value: string, pepper: string): string {
  return createHash("sha256").update(`${pepper}:${value}`).digest("hex");
}

export function randomOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

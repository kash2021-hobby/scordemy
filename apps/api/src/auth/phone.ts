const LOCAL = /^[6-9]\d{9}$/;

/** Accepts 10-digit Indian mobiles, with or without a 91 / +91 prefix. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local =
    digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (!LOCAL.test(local)) return null;
  return `+91${local}`;
}

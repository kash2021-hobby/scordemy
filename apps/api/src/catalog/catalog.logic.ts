export const BATCH_LANGUAGES = ["bilingual", "assamese", "english"] as const;
export type BatchLanguage = (typeof BATCH_LANGUAGES)[number];

/** MRP is the struck-through price, so it can never be lower than what the student pays. */
export function priceError(price: number, mrp: number): string | null {
  return mrp < price ? "MRP cannot be lower than the price." : null;
}

/** Trim and collapse spaces, so "General  Science " and "General Science" are the same name. */
export function cleanName(value: unknown): unknown {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : value;
}

type Env = Record<string, string | undefined>;

/** Staging and production sit on the internet. Anything else is a developer's computer. */
export function isDeployed(env: Env) {
  return env.NODE_ENV === "production" || env.NODE_ENV === "staging";
}

const SECRETS = ["JWT_ACCESS_SECRET", "OTP_PEPPER", "FILE_SIGNING_SECRET"];

/** Settings that would make a deployed API unsafe. The API must not start with any of these. */
export function startupErrors(env: Env): string[] {
  if (!isDeployed(env)) return [];
  const errors: string[] = [];
  for (const name of SECRETS) {
    const value = env[name]?.trim() ?? "";
    if (value.length < 32 || value.startsWith("dev-only")) {
      errors.push(`${name} must be a random value of at least 32 characters.`);
    }
  }
  const values = SECRETS.map((name) => env[name]?.trim()).filter(Boolean);
  if (new Set(values).size !== values.length) errors.push("Each secret must be different.");
  if (!env.DATABASE_URL?.trim()) errors.push("DATABASE_URL is missing.");
  if (!/^https:\/\/[^/]+$/.test(env.WEB_ORIGIN?.trim() ?? "")) {
    errors.push("WEB_ORIGIN must be the web address, starting with https:// and with no slash at the end.");
  }
  return errors;
}

/** Things that will not work yet. The API still starts. */
export function startupWarnings(env: Env): string[] {
  if (!isDeployed(env)) return [];
  const missing = (...names: string[]) => names.some((name) => !env[name]?.trim());
  const warnings: string[] = [];
  if (missing("WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_OTP_TEMPLATE")) {
    warnings.push(
      env.NODE_ENV === "production"
        ? "WhatsApp is not set up. Nobody can sign in."
        : "WhatsApp is not set up. Login codes are printed in this log.",
    );
  }
  if (missing("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET")) {
    warnings.push("Razorpay is not set up. Online payments do not work.");
  }
  if (missing("S3_BUCKET")) {
    warnings.push("S3_BUCKET is not set. Uploaded files stay on this server's disk.");
  }
  return warnings;
}

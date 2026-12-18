import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

process.env.SKIP_DB_CONNECT = "1";
process.env.WRITE_OPENAPI = "1";
process.env.JWT_ACCESS_SECRET ??= "openapi-spec";
process.env.OTP_PEPPER ??= "openapi-spec";
process.env.DATABASE_URL ??= "postgresql://scordemy:scordemy@localhost:5432/scordemy";

async function main() {
  const { createApp } = await import("../main");
  const { app, document } = await createApp();
  writeFileSync(resolve(__dirname, "../../openapi.json"), JSON.stringify(document, null, 2));
  await app.close();
}

void main();

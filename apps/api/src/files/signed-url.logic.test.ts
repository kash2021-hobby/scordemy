import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FILE_URL_TTL_SECONDS, fileSignature, fileUrlValid, watermarkLabel } from "./signed-url.logic";

describe("signed file urls", () => {
  const secret = "test-secret";
  const fileId = "file-1";
  const userId = "user-1";
  const now = 1_700_000_000;

  it("accepts a fresh signature and rejects an expired or altered one", () => {
    const exp = now + FILE_URL_TTL_SECONDS;
    const signature = fileSignature(fileId, userId, exp, secret);
    assert.equal(fileUrlValid(fileId, userId, exp, signature, secret, now), true);
    assert.equal(fileUrlValid(fileId, userId, exp, signature, secret, exp + 1), false);
    assert.equal(fileUrlValid(fileId, "other-user", exp, signature, secret, now), false);
  });

  it("stamps the student phone and an India date", () => {
    const label = watermarkLabel("+919000000004", new Date("2026-12-19T12:00:00.000Z"));
    assert.equal(label, "+919000000004 · 19 Dec 2026");
  });
});

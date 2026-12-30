import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { startupErrors, startupWarnings } from "./startup.logic";

const good = {
  NODE_ENV: "production",
  JWT_ACCESS_SECRET: "a".repeat(40),
  OTP_PEPPER: "b".repeat(40),
  FILE_SIGNING_SECRET: "c".repeat(40),
  DATABASE_URL: "postgresql://db",
  WEB_ORIGIN: "https://example.com",
};

describe("startup checks", () => {
  it("lets a developer's computer start with anything", () => {
    assert.deepEqual(startupErrors({}), []);
    assert.deepEqual(startupWarnings({ NODE_ENV: "development" }), []);
  });

  it("accepts a complete setup", () => {
    assert.deepEqual(startupErrors(good), []);
    assert.deepEqual(startupErrors({ ...good, NODE_ENV: "staging" }), []);
  });

  it("refuses example, short and repeated secrets", () => {
    assert.equal(startupErrors({ ...good, OTP_PEPPER: "dev-only-change-me-otp-and-some-more-text" }).length, 1);
    assert.equal(startupErrors({ ...good, JWT_ACCESS_SECRET: "short" }).length, 1);
    assert.equal(startupErrors({ ...good, OTP_PEPPER: good.JWT_ACCESS_SECRET }).length, 1);
  });

  it("refuses a web address that is not https or ends in a slash", () => {
    assert.equal(startupErrors({ ...good, WEB_ORIGIN: "http://example.com" }).length, 1);
    assert.equal(startupErrors({ ...good, WEB_ORIGIN: "https://example.com/" }).length, 1);
  });

  it("warns about services that are not connected", () => {
    assert.equal(startupWarnings(good).length, 3);
    assert.match(startupWarnings(good)[0], /Nobody can sign in/);
    assert.match(startupWarnings({ ...good, NODE_ENV: "staging" })[0], /printed in this log/);
  });
});

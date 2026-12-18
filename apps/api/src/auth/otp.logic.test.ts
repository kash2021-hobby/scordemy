import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decideSend, lockAfterFailure, OTP_MAX_ATTEMPTS } from "./otp.logic";

describe("decideSend", () => {
  const now = new Date("2026-12-17T12:00:00Z");

  it("blocks the fourth send inside 10 minutes", () => {
    const decision = decideSend(3, null, now);
    assert.equal(decision.ok, false);
    if (!decision.ok) assert.equal(decision.code, "OTP_RATE_LIMITED");
  });

  it("blocks a resend inside 30 seconds", () => {
    const decision = decideSend(1, new Date(now.getTime() - 10_000), now);
    assert.equal(decision.ok, false);
    if (!decision.ok) assert.equal(decision.code, "OTP_RESEND_WAIT");
  });

  it("allows a send when the window is clear", () => {
    assert.equal(decideSend(0, null, now).ok, true);
  });
});

describe("lockAfterFailure", () => {
  it("locks for 15 minutes on the fifth wrong code", () => {
    const now = new Date("2026-12-17T12:00:00Z");
    const locked = lockAfterFailure(OTP_MAX_ATTEMPTS, now);
    assert.equal(locked?.toISOString(), "2026-12-17T12:15:00.000Z");
  });

  it("does not lock before the fifth wrong code", () => {
    assert.equal(lockAfterFailure(4, new Date()), null);
  });
});

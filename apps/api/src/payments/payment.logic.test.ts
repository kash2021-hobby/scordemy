import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import {
  accessUntilAfterPayment,
  instalmentStatus,
  modeLabel,
  outstandingAmount,
  webhookSignatureValid,
} from "./payment.logic";

const now = new Date("2026-12-19T06:00:00Z");

describe("instalments", () => {
  it("marks a past unpaid due date overdue in India time", () => {
    assert.equal(instalmentStatus(new Date("2026-12-18"), false, now), "overdue");
    assert.equal(instalmentStatus(new Date("2026-12-19"), false, now), "due");
    assert.equal(instalmentStatus(new Date("2026-12-18"), true, now), "paid");
  });

  it("never reports negative outstanding", () => {
    assert.equal(outstandingAmount(4999, 2000), 2999);
    assert.equal(outstandingAmount(4999, 6000), 0);
  });

  it("maps Razorpay methods to the payments table labels", () => {
    assert.equal(modeLabel("upi"), "UPI");
    assert.equal(modeLabel("card"), "Card");
    assert.equal(modeLabel("netbanking"), "Netbank");
  });
});

describe("razorpay webhook", () => {
  it("accepts a matching signature and rejects a changed body", () => {
    const secret = "whsec";
    const body = Buffer.from('{"event":"payment_link.paid"}');
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    assert.equal(webhookSignatureValid(body, signature, secret), true);
    assert.equal(webhookSignatureValid(Buffer.from("{}"), signature, secret), false);
  });
});

describe("access after payment", () => {
  it("keeps a later live grant and otherwise uses the next due date", () => {
    const live = new Date("2027-03-04T18:30:00Z");
    const kept = accessUntilAfterPayment({ now, liveUntil: live, nextDueDay: "2027-01-05" });
    assert.equal(kept.toISOString(), live.toISOString());
    const fromDue = accessUntilAfterPayment({ now, liveUntil: null, nextDueDay: "2027-01-05" });
    assert.equal(fromDue.toISOString(), "2027-01-05T18:29:59.999Z");
  });
});

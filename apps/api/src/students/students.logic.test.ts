import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { daysLeft, loginDaysInWindow, outstandingAmount } from "./students.logic";

describe("outstandingAmount", () => {
  it("is total fee minus payments, never negative", () => {
    assert.equal(outstandingAmount(4999, 2000), 2999);
    assert.equal(outstandingAmount(4999, 6000), 0);
  });
});

describe("daysLeft", () => {
  it("counts India calendar days until the grant ends", () => {
    const now = new Date("2026-12-19T10:00:00+05:30");
    assert.equal(daysLeft(new Date("2027-03-04T18:30:00Z"), now), 76);
  });
});

describe("loginDaysInWindow", () => {
  it("counts distinct India login days in the last 30", () => {
    const now = new Date("2026-12-19T18:00:00+05:30");
    assert.equal(
      loginDaysInWindow(
        [
          new Date("2026-12-19T08:00:00+05:30"),
          new Date("2026-12-19T21:00:00+05:30"),
          new Date("2026-12-10T09:00:00+05:30"),
          new Date("2026-11-01T09:00:00+05:30"),
        ],
        now,
      ),
      2,
    );
  });
});

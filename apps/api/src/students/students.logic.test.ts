import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { averageSessionSeconds, daysLeft, loginDaysInWindow, mockPercent, outstandingAmount } from "./students.logic";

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

describe("mockPercent", () => {
  it("is null when the mock has no approved questions", () => {
    assert.equal(mockPercent(12, 0), null);
  });

  it("rounds the score against the approved question count", () => {
    assert.equal(mockPercent(31.5, 50), 63);
  });
});

describe("averageSessionSeconds", () => {
  it("returns null when the student has not watched anything", () => {
    assert.equal(averageSessionSeconds([]), null);
  });

  it("averages unique seconds across sessions split by a 30-minute gap", () => {
    const video = "01900000-0000-7000-8000-000000000017";
    assert.equal(
      averageSessionSeconds([
        { at: new Date("2026-12-19T10:00:00+05:30"), videoId: video, startS: 0, endS: 60 },
        { at: new Date("2026-12-19T10:00:10+05:30"), videoId: video, startS: 60, endS: 120 },
        { at: new Date("2026-12-19T10:00:20+05:30"), videoId: video, startS: 50, endS: 120 },
        { at: new Date("2026-12-19T12:00:00+05:30"), videoId: video, startS: 0, endS: 40 },
      ]),
      80,
    );
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isBelowThreshold, kolkataDayStart, kolkataWeekStart, latestAttempts, newPaidThisWeek, scorePercent } from "./dashboard.logic";

describe("kolkata windows", () => {
  it("starts the India day at midnight IST", () => {
    assert.equal(kolkataDayStart(new Date("2026-12-19T18:45:00+05:30")).toISOString(), "2026-12-18T18:30:00.000Z");
  });

  it("starts the India week on Monday", () => {
    assert.equal(kolkataWeekStart(new Date("2026-12-19T18:45:00+05:30")).toISOString(), "2026-12-13T18:30:00.000Z");
  });
});

describe("newPaidThisWeek", () => {
  it("counts students whose first payment landed this week", () => {
    const weekStart = new Date("2026-12-13T18:30:00.000Z");
    const weekEnd = new Date("2026-12-20T18:30:00.000Z");
    assert.equal(
      newPaidThisWeek(
        [new Date("2026-12-16T06:00:00Z"), new Date("2026-12-05T06:00:00Z"), new Date("2026-12-19T06:00:00Z")],
        weekStart,
        weekEnd,
      ),
      2,
    );
  });
});

describe("below-threshold mocks", () => {
  it("does not flag a mock whose pass mark is still null", () => {
    assert.equal(isBelowThreshold(1, 5, null), false);
  });

  it("flags a score under the stored pass mark", () => {
    assert.equal(scorePercent(2, 5), 40);
    assert.equal(isBelowThreshold(2, 5, 60), true);
    assert.equal(isBelowThreshold(3, 5, 60), false);
  });

  it("keeps the latest submitted attempt per student and mock", () => {
    const rows = latestAttempts([
      { userId: "a", mockId: "m1", submittedAt: new Date("2026-12-18T10:00:00Z"), score: 1 },
      { userId: "a", mockId: "m1", submittedAt: new Date("2026-12-19T10:00:00Z"), score: 4 },
      { userId: "b", mockId: "m1", submittedAt: new Date("2026-12-19T11:00:00Z"), score: 2 },
    ]);
    assert.equal(rows.length, 2);
    assert.equal(rows.find((row) => row.userId === "a")?.score, 4);
  });
});

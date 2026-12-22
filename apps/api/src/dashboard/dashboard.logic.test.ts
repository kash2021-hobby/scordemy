import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { kolkataDayStart, kolkataWeekStart, newPaidThisWeek } from "./dashboard.logic";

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

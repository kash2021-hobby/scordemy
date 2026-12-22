import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  accuracyOf,
  mockClosesAt,
  mockPhase,
  mmss,
  percentileOf,
  rankOf,
  remainingSeconds,
  scoreAttempt,
} from "./mock.logic";

describe("scoreAttempt", () => {
  const correctKey = { q1: 0, q2: 1, q3: 2 };

  it("applies negative marking and ignores skipped questions", () => {
    // q1 correct, q2 wrong, q3 skipped
    const { correct, wrong, score } = scoreAttempt(
      { q1: 0, q2: 0 },
      correctKey,
      0.25,
    );
    assert.equal(correct, 1);
    assert.equal(wrong, 1);
    assert.equal(score, 0.75);
  });

  it("ignores answer keys that are not part of the mock", () => {
    const { correct, wrong } = scoreAttempt(
      { q1: 0, unknown: 1 },
      correctKey,
      0.25,
    );
    assert.equal(correct, 1);
    assert.equal(wrong, 0);
  });

  it("scores a fully skipped attempt as zero", () => {
    const { correct, wrong, score } = scoreAttempt({}, correctKey, 0.25);
    assert.equal(correct, 0);
    assert.equal(wrong, 0);
    assert.equal(score, 0);
  });
});

describe("rankOf / percentileOf (Handbook 6.6)", () => {
  const scores = [31.5, 22, 40, 31.5, 10];

  it("ties share a rank", () => {
    assert.equal(rankOf(31.5, scores), 2); // one strictly above
    assert.equal(rankOf(40, scores), 1);
    assert.equal(rankOf(10, scores), 5);
  });

  it("percentile is the share strictly below", () => {
    assert.equal(percentileOf(31.5, scores), 40); // 2 of 5 strictly below (22, 10)
    assert.equal(percentileOf(10, scores), 0);
    assert.equal(percentileOf(40, scores), 80); // 4 of 5 strictly below
    assert.equal(percentileOf(0, []), 0);
  });
});

describe("accuracyOf", () => {
  it("is correct / answered", () => {
    assert.equal(accuracyOf(3, 1), 75);
    assert.equal(accuracyOf(0, 0), null);
  });
});

describe("mmss", () => {
  it("formats seconds as m:ss", () => {
    assert.equal(mmss(0), "0:00");
    assert.equal(mmss(59), "0:59");
    assert.equal(mmss(60), "1:00");
    assert.equal(mmss(1122), "18:42");
  });
});

describe("mockPhase / remainingSeconds (server-authoritative clock)", () => {
  const opens = new Date("2026-12-19T12:00:00Z");
  const mock = { opensAt: opens, closesAt: null, minutes: 30 };

  it("is not-open before opens_at", () => {
    assert.equal(mockPhase(mock, new Date("2026-12-19T11:00:00Z")), "not-open");
    // remainingSeconds is a pure countdown-to-close: 12:30 − 11:00 = 5400s
    assert.equal(remainingSeconds(mock, new Date("2026-12-19T11:00:00Z")), 5400);
  });

  it("is open inside the window with a positive countdown", () => {
    const now = new Date("2026-12-19T12:10:00Z");
    assert.equal(mockPhase(mock, now), "open");
    assert.equal(remainingSeconds(mock, now), 1200); // 20 min left
  });

  it("is closed past opens_at + minutes", () => {
    assert.equal(mockPhase(mock, new Date("2026-12-19T12:31:00Z")), "closed");
    assert.equal(remainingSeconds(mock, new Date("2026-12-19T12:31:00Z")), 0);
  });

  it("honours an explicit closes_at over minutes", () => {
    const withClose = { opensAt: opens, closesAt: new Date("2026-12-19T13:00:00Z"), minutes: 30 };
    assert.equal(mockClosesAt(withClose).toISOString(), "2026-12-19T13:00:00.000Z");
    assert.equal(remainingSeconds(withClose, new Date("2026-12-19T12:00:00Z")), 3600);
  });
});

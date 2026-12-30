import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  accuracyOf,
  attemptDeadline,
  finalSubmission,
  mockClosesAt,
  mockPhase,
  mmss,
  percentileOf,
  questionError,
  rankOf,
  remainingSeconds,
  reviewOf,
  scoreAttempt,
  weakChaptersOf,
  windowError,
  wrongQuestionIds,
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

describe("weak chapters + review (Handbook 6.6)", () => {
  const questions = [
    { id: "q1", text: "A?", options: ["a1", "a2"], answerIdx: 0, explanation: "e1", sourcePdfId: "pdf1" },
    { id: "q2", text: "B?", options: ["b1", "b2"], answerIdx: 1, explanation: null, sourcePdfId: "pdf1" },
    { id: "q3", text: "C?", options: ["c1", "c2"], answerIdx: 0, explanation: "e3", sourcePdfId: null },
  ];
  const answers = { q1: 1, q2: 1, q3: 0 }; // q1 wrong, q3 wrong, q2 right
  const key = { q1: 0, q2: 1, q3: 1 };

  it("lists the wrong question ids", () => {
    assert.deepEqual(wrongQuestionIds(answers, key), ["q1", "q3"]);
  });

  it("maps wrong answers to chapter titles, skipping unmapped questions", () => {
    const titles = weakChaptersOf(questions, ["q1", "q3"], { pdf1: "Orunodoi 3.0" });
    assert.deepEqual(titles, ["Orunodoi 3.0"]);
  });

  it("builds a review row for each wrong question", () => {
    const review = reviewOf(questions, answers, ["q1", "q3"]);
    assert.equal(review.length, 2);
    assert.deepEqual(
      review.map((row) => [row.questionId, row.chosen, row.correctText]),
      [
        ["q1", 1, "a1"],
        ["q3", 0, "c1"],
      ],
    );
  });
});

describe("attemptDeadline", () => {
  const at = (iso: string) => new Date(iso);

  it("ends with the mock when the student starts late", () => {
    const mock = { opensAt: at("2026-12-19T12:00:00Z"), closesAt: null, minutes: 30 };
    assert.deepEqual(attemptDeadline(mock, at("2026-12-19T12:10:00Z")), at("2026-12-19T12:30:00Z"));
  });

  it("gives only the mock's minutes when the mock stays open for days", () => {
    const mock = { opensAt: at("2026-12-01T00:00:00Z"), closesAt: at("2027-12-31T00:00:00Z"), minutes: 30 };
    assert.deepEqual(attemptDeadline(mock, at("2026-12-19T12:10:00Z")), at("2026-12-19T12:40:00Z"));
  });

  it("gives the full minutes when no window is set", () => {
    const mock = { opensAt: null, closesAt: null, minutes: 30 };
    assert.deepEqual(attemptDeadline(mock, at("2026-12-19T12:10:00Z")), at("2026-12-19T12:40:00Z"));
  });
});

describe("finalSubmission", () => {
  const deadline = new Date("2026-12-19T12:30:00Z");

  it("uses the sent answers while there is time left", () => {
    const now = new Date("2026-12-19T12:29:00Z");
    assert.deepEqual(finalSubmission(deadline, { q1: 0 }, { q1: 0, q2: 1 }, now), {
      answers: { q1: 0, q2: 1 },
      submittedAt: now,
    });
  });

  it("uses only the saved answers after the deadline, dated to it", () => {
    assert.deepEqual(finalSubmission(deadline, { q1: 0 }, { q1: 0, q2: 1 }, new Date("2026-12-19T15:00:00Z")), {
      answers: { q1: 0 },
      submittedAt: deadline,
    });
  });
});

describe("questionError / windowError", () => {
  it("needs four different options and a marked answer", () => {
    assert.equal(questionError(["a", "b", "c", "d"], 3), null);
    assert.equal(questionError(["a", " ", "c", "d"], 0), "Fill in all four options.");
    assert.equal(questionError(["a", "A ", "c", "d"], 0), "Two options are the same.");
    assert.equal(questionError(["a", "b", "c", "d"], 4), "Mark the correct option.");
  });

  it("needs an opening time and room for the full duration", () => {
    const opensAt = new Date("2026-12-19T12:00:00Z");
    assert.equal(windowError({ opensAt: null, closesAt: null, minutes: 30 }), null);
    assert.equal(windowError({ opensAt, closesAt: null, minutes: 30 }), null);
    assert.equal(windowError({ opensAt, closesAt: new Date("2026-12-19T12:30:00Z"), minutes: 30 }), null);
    assert.match(windowError({ opensAt, closesAt: new Date("2026-12-19T12:29:00Z"), minutes: 30 }) ?? "", /full duration/);
    assert.match(windowError({ opensAt: null, closesAt: opensAt, minutes: 30 }) ?? "", /opening time/);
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

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseTopics, teacherClashes } from "./schedule.logic";

describe("teacherClashes", () => {
  const start = new Date("2026-12-19T12:30:00.000Z");

  it("blocks another event inside 90 minutes", () => {
    assert.equal(teacherClashes(start, [new Date("2026-12-19T13:50:00.000Z")]), true);
  });

  it("allows an event exactly 90 minutes later", () => {
    assert.equal(teacherClashes(start, [new Date("2026-12-19T14:00:00.000Z")]), false);
  });
});

describe("parseTopics", () => {
  it("splits a comma-separated syllabus list", () => {
    assert.deepEqual(parseTopics("Digestive system, Circulatory system"), [
      "Digestive system",
      "Circulatory system",
    ]);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { coursesWithAccess, defaultCourseId } from "./my-courses.logic";

const now = new Date("2026-12-30T06:00:00Z");
const later = new Date("2027-03-01T00:00:00Z");
const courses = [
  { id: "science", batchId: "adre" },
  { id: "maths", batchId: "adre" },
  { id: "polity", batchId: "apsc" },
];

describe("my courses", () => {
  it("lists every course of a batch the student holds", () => {
    const grants = [{ scopeType: "batch" as const, scopeId: "adre", until: later, revokedAt: null }];
    assert.deepEqual(coursesWithAccess(courses, grants, now).map((course) => course.id), ["science", "maths"]);
  });

  it("lists only the course for a course grant", () => {
    const grants = [{ scopeType: "course" as const, scopeId: "polity", until: later, revokedAt: null }];
    assert.deepEqual(coursesWithAccess(courses, grants, now).map((course) => course.id), ["polity"]);
  });

  it("leaves out expired and revoked grants", () => {
    const grants = [
      { scopeType: "batch" as const, scopeId: "adre", until: new Date("2026-12-01T00:00:00Z"), revokedAt: null },
      { scopeType: "batch" as const, scopeId: "apsc", until: later, revokedAt: now },
    ];
    assert.deepEqual(coursesWithAccess(courses, grants, now), []);
  });

  it("opens the course watched last", () => {
    assert.equal(defaultCourseId(courses, "maths"), "maths");
  });

  it("opens the first course when the last one is no longer allowed", () => {
    assert.equal(defaultCourseId(courses.slice(0, 1), "polity"), "science");
    assert.equal(defaultCourseId(courses, null), "science");
    assert.equal(defaultCourseId([], "science"), null);
  });
});

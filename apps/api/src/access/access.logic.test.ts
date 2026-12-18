import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { grantAllows, type GrantView } from "./access.logic";

const now = new Date("2026-12-17T12:00:00Z");
const courseId = "course-1";
const batchId = "batch-1";

function grant(partial: Partial<GrantView>): GrantView {
  return {
    scopeType: "batch",
    scopeId: batchId,
    until: new Date("2027-03-04T18:30:00Z"),
    revokedAt: null,
    ...partial,
  };
}

describe("grantAllows", () => {
  it("allows a live batch grant", () => {
    assert.equal(grantAllows([grant({})], courseId, batchId, now), true);
  });

  it("allows a grant scoped to the course", () => {
    assert.equal(
      grantAllows([grant({ scopeType: "course", scopeId: courseId })], courseId, batchId, now),
      true,
    );
  });

  it("rejects an expired or revoked grant", () => {
    assert.equal(
      grantAllows([grant({ until: new Date("2026-01-01T00:00:00Z") })], courseId, batchId, now),
      false,
    );
    assert.equal(
      grantAllows([grant({ revokedAt: now })], courseId, batchId, now),
      false,
    );
  });

  it("rejects a grant for a different batch", () => {
    assert.equal(
      grantAllows([grant({ scopeId: "other" })], courseId, batchId, now),
      false,
    );
  });
});

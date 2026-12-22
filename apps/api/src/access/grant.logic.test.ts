import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { grantIsLive, reminderKind } from "./grant.logic";

describe("grant expiry", () => {
  const now = new Date("2026-12-19T12:00:00.000Z");

  it("asks for a 7-day reminder, then a 1-day reminder", () => {
    assert.equal(reminderKind(new Date("2026-12-25T12:00:00.000Z"), now), "access_expiry_7d");
    assert.equal(reminderKind(new Date("2026-12-20T11:00:00.000Z"), now), "access_expiry_1d");
    assert.equal(reminderKind(new Date("2027-03-04T18:30:00.000Z"), now), null);
  });

  it("treats a grant as live through its until time", () => {
    assert.equal(grantIsLive(now, null, now), true);
    assert.equal(grantIsLive(new Date("2026-12-19T11:59:00.000Z"), null, now), false);
    assert.equal(grantIsLive(new Date("2027-03-04T18:30:00.000Z"), now, now), false);
  });
});

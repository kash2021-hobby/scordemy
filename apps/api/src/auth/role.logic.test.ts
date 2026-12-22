import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { roleChangeError } from "./role.logic";

describe("roleChangeError", () => {
  it("blocks an admin from changing their own role", () => {
    assert.equal(
      roleChangeError({
        actorId: "a1",
        targetId: "a1",
        currentRole: "admin",
        nextRole: "teacher",
        adminCount: 2,
      }),
      "You cannot change your own role.",
    );
  });

  it("keeps the last admin in place", () => {
    assert.equal(
      roleChangeError({
        actorId: "a1",
        targetId: "a2",
        currentRole: "admin",
        nextRole: "student",
        adminCount: 1,
      }),
      "Keep at least one admin.",
    );
  });

  it("allows promoting a student when another admin remains", () => {
    assert.equal(
      roleChangeError({
        actorId: "a1",
        targetId: "s1",
        currentRole: "student",
        nextRole: "teacher",
        adminCount: 1,
      }),
      null,
    );
  });
});

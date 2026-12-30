import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { districtOptions, needsProfile } from "./profile";

describe("new student profile", () => {
  it("asks a student until both the name and the district are saved", () => {
    assert.equal(needsProfile({ role: "student", name: null, district: null }), true);
    assert.equal(needsProfile({ role: "student", name: "Ankita Bora", district: null }), true);
    assert.equal(needsProfile({ role: "student", name: " ", district: "Jorhat" }), true);
    assert.equal(needsProfile({ role: "student", name: "Ankita Bora", district: "Jorhat" }), false);
  });

  it("never asks staff", () => {
    for (const role of ["teacher", "counselor", "admin"]) {
      assert.equal(needsProfile({ role, name: null, district: null }), false);
    }
  });

  it("saves the same district name in both languages", () => {
    const english = districtOptions("en").map((option) => option.value);
    assert.deepEqual(districtOptions("as").map((option) => option.value), english);
    assert.equal(english.length, 36);
    assert.equal(new Set(english).size, 36);
  });

  it("is the same file in the web and phone apps", () => {
    const here = readFileSync(join(__dirname, "profile.ts"), "utf8");
    assert.equal(readFileSync(join(__dirname, "../../mobile/src/profile.ts"), "utf8"), here);
  });
});

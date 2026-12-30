import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loginPath, safeNext } from "./links";

describe("links after login (S01)", () => {
  it("keeps a student page and its query", () => {
    assert.equal(safeNext("/student/watch?courseId=a&videoId=b"), "/student/watch?courseId=a&videoId=b");
    assert.equal(loginPath("/student/mocks", "?mock=1"), "/?next=%2Fstudent%2Fmocks%3Fmock%3D1");
  });

  it("refuses other sites and other areas", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/admin", "/studentx", "", null]) {
      assert.equal(safeNext(bad), null);
    }
  });

  it("uses the plain login page for Home and staff pages", () => {
    assert.equal(loginPath("/student"), "/");
    assert.equal(loginPath("/admin/gk"), "/");
  });
});

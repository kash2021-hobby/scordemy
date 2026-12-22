import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gkChapterReadable, timelinePdfReleased } from "./file-access.logic";

const now = new Date("2026-12-19T12:00:00Z");

describe("timelinePdfReleased", () => {
  it("allows a visible item whose release time has passed", () => {
    assert.equal(timelinePdfReleased({ visible: true, releaseAt: new Date("2026-11-01T00:30:00Z") }, now), true);
  });

  it("hides a draft or a future release", () => {
    assert.equal(timelinePdfReleased({ visible: false, releaseAt: null }, now), false);
    assert.equal(timelinePdfReleased({ visible: true, releaseAt: new Date("2027-01-01T00:00:00Z") }, now), false);
  });
});

describe("gkChapterReadable", () => {
  it("opens a published all-audience chapter to any student", () => {
    assert.equal(gkChapterReadable({ publishedAt: now, audience: "all" }, false), true);
  });

  it("keeps unpublished and paid chapters closed without a live grant", () => {
    assert.equal(gkChapterReadable({ publishedAt: null, audience: "all" }, true), false);
    assert.equal(gkChapterReadable({ publishedAt: now, audience: "paid" }, false), false);
    assert.equal(gkChapterReadable({ publishedAt: now, audience: "paid" }, true), true);
  });
});

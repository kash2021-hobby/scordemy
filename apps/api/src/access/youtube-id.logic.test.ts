import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { youtubeIdIfEntitled } from "./youtube-id.logic";

describe("youtubeIdIfEntitled", () => {
  it("returns the id only when the student has access and the video is unlocked", () => {
    assert.equal(
      youtubeIdIfEntitled({ hasAccess: true, locked: false, youtubeId: "abc123xyz01" }),
      "abc123xyz01",
    );
  });

  it("hides the id with no grant or while the unlock-gate is closed", () => {
    assert.equal(
      youtubeIdIfEntitled({ hasAccess: false, locked: false, youtubeId: "abc123xyz01" }),
      undefined,
    );
    assert.equal(
      youtubeIdIfEntitled({ hasAccess: true, locked: true, youtubeId: "abc123xyz01" }),
      undefined,
    );
  });
});

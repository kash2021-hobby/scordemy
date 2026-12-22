import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseChapters } from "./chapters";
import { courseCompletionPct, itemReleased, itemStatus, lockedVideoIds, videoDone } from "./timeline.logic";
import { parseYoutubeId } from "./youtube";

const now = new Date("2026-12-19T06:00:00Z");

describe("parseYoutubeId", () => {
  it("reads watch, share, and raw ids", () => {
    assert.equal(parseYoutubeId("dQw4w9wgGcQ"), "dQw4w9wgGcQ");
    assert.equal(parseYoutubeId("https://www.youtube.com/watch?v=dQw4w9wgGcQ"), "dQw4w9wgGcQ");
    assert.equal(parseYoutubeId("https://youtu.be/dQw4w9wgGcQ"), "dQw4w9wgGcQ");
    assert.equal(parseYoutubeId("scordemy-laws-of-motion"), "scordemy-laws-of-motion");
  });

  it("rejects a non-youtube url", () => {
    assert.equal(parseYoutubeId("https://example.com/watch?v=dQw4w9wgGcQ"), null);
  });
});

describe("parseChapters", () => {
  it("parses mm:ss titles", () => {
    assert.deepEqual(parseChapters("0:00 Laws of Motion\n7:35 Friction"), [
      { n: 1, title: "Laws of Motion", startS: 0 },
      { n: 2, title: "Friction", startS: 455 },
    ]);
  });
});

describe("timeline locks", () => {
  const items = [
    { id: "1", type: "video" as const, refId: "v1", visible: true, releaseAt: null },
    { id: "2", type: "mock" as const, refId: "m1", visible: true, releaseAt: null, unlockGate: true },
    { id: "3", type: "video" as const, refId: "v2", visible: true, releaseAt: null },
  ];

  it("locks the next video until the gated mock is submitted", () => {
    assert.deepEqual([...lockedVideoIds(items, new Set(), now)], ["v2"]);
    assert.deepEqual([...lockedVideoIds(items, new Set(["m1"]), now)], []);
  });

  it("hides items that are not yet released", () => {
    assert.equal(itemReleased({ visible: true, releaseAt: new Date("2026-12-20T00:30:00Z") }, now), false);
    assert.equal(itemStatus({ visible: false, releaseAt: null }, now), "Draft");
    assert.equal(itemStatus({ visible: true, releaseAt: new Date("2026-12-20T00:30:00Z") }, now), "Scheduled");
  });

  it("weights course completion by duration", () => {
    assert.equal(courseCompletionPct([{ durationS: 100, fraction: 1 }, { durationS: 100, fraction: 0 }]), 50);
    assert.equal(videoDone(0.9), true);
    assert.equal(videoDone(0.89), false);
  });
});

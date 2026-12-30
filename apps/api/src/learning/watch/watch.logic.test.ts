import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyIntervals, mergeSpans, uniqueSeconds, watchStreakDays } from "./watch.logic";

describe("watchStreakDays", () => {
  const now = new Date("2026-12-30T12:00:00+05:30");
  const watched = (at: string, seconds: number, startS = 0) => ({
    at: new Date(at),
    videoId: "v1",
    startS,
    endS: startS + seconds,
  });

  it("is zero with no watch time", () => {
    assert.equal(watchStreakDays([], now), 0);
  });

  it("counts consecutive days that reach five minutes", () => {
    const ticks = [
      watched("2026-12-30T09:00:00+05:30", 300),
      watched("2026-12-29T09:00:00+05:30", 400),
      watched("2026-12-28T09:00:00+05:30", 299),
      watched("2026-12-27T09:00:00+05:30", 900),
    ];
    assert.equal(watchStreakDays(ticks, now), 2);
  });

  it("keeps yesterday's streak while today is still short", () => {
    const ticks = [watched("2026-12-30T09:00:00+05:30", 60), watched("2026-12-29T09:00:00+05:30", 300)];
    assert.equal(watchStreakDays(ticks, now), 1);
  });

  it("does not count rewatched seconds twice in a day", () => {
    const ticks = [watched("2026-12-30T09:00:00+05:30", 200), watched("2026-12-30T09:10:00+05:30", 200)];
    assert.equal(watchStreakDays(ticks, now), 0);
  });

  it("uses the India calendar day", () => {
    // 19:00 UTC on the 29th is already the 30th in India.
    assert.equal(watchStreakDays([watched("2026-12-29T19:00:00Z", 300)], new Date("2026-12-31T06:00:00Z")), 1);
  });
});

describe("mergeSpans (Handbook 6.3)", () => {
  it("merges overlaps and touching ranges", () => {
    assert.deepEqual(mergeSpans([[0, 60], [50, 120], [200, 300]], 600), [[0, 120], [200, 300]]);
  });

  it("clips to the video length and drops empty ranges", () => {
    assert.deepEqual(mergeSpans([[500, 700], [0, 0], [600, 500]], 600), [[500, 600]]);
  });

  it("returns nothing for an empty batch", () => {
    assert.deepEqual(mergeSpans([], 600), []);
  });
});

describe("uniqueSeconds", () => {
  it("counts each second only once across overlaps", () => {
    assert.equal(uniqueSeconds([[0, 30], [20, 60]], 300), 60);
  });

  it("never exceeds the video length", () => {
    assert.equal(uniqueSeconds([[0, 1000]], 300), 300);
  });
});

describe("applyIntervals", () => {
  const history: Array<Readonly<[number, number]>> = [[0, 30], [20, 60], [300, 330]];

  it("merges the new batch into the stored history", () => {
    const result = applyIntervals(60, [...history, [55, 90]], 600);
    // [0,30]∪[20,60]∪[55,90] = [0,90] = 90 s; [300,330] = 30 s → 120 s
    assert.equal(result.uniqueSeconds, 120);
    assert.equal(result.lastPosS, 330); // deepest point reached
    assert.ok(Math.abs(result.fraction - 120 / 600) < 1e-9);
  });

  it("treats a resend of the same batch as no new progress", () => {
    const result = applyIntervals(60, [...history, [55, 60]], 600);
    assert.equal(result.uniqueSeconds, 90); // [0,90] is already covered
  });

  it("never moves the resume position backwards", () => {
    // Deepest point so far is 330; a later batch near the start must not rewind it.
    const result = applyIntervals(330, [...history, [0, 10]], 600);
    assert.equal(result.lastPosS, 330);
    assert.equal(result.uniqueSeconds, 90); // [0,30]+[20,60]+[300,330]+[0,10] → [0,60]+[300,330] = 90 s
  });

  it("caps the fraction at 1 for a full watch", () => {
    const result = applyIntervals(0, [[0, 100], [50, 600]], 600);
    assert.equal(result.uniqueSeconds, 600);
    assert.equal(result.fraction, 1);
    assert.equal(result.lastPosS, 600);
  });
});

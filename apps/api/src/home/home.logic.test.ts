import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { homeSections, isOnHome, safeHomeLink, type HomeItemRow } from "./home.logic";

const now = new Date("2026-12-30T06:00:00Z");

function row(patch: Partial<HomeItemRow>): HomeItemRow {
  return {
    id: "a",
    kind: "promo",
    title: "Card",
    titleAs: null,
    sub: null,
    kicker: null,
    badge: null,
    meta: null,
    theme: "blue",
    link: null,
    position: 1,
    live: true,
    startsAt: null,
    endsAt: null,
    ...patch,
  };
}

describe("home content", () => {
  it("hides drafts, cards that have not started, and cards that ended", () => {
    assert.equal(isOnHome(row({}), now), true);
    assert.equal(isOnHome(row({ live: false }), now), false);
    assert.equal(isOnHome(row({ startsAt: new Date("2026-12-31T00:00:00Z") }), now), false);
    assert.equal(isOnHome(row({ endsAt: now }), now), false);
  });

  it("splits promos and trending, in admin order", () => {
    const result = homeSections(
      [
        row({ id: "p2", position: 2 }),
        row({ id: "t1", kind: "trending" }),
        row({ id: "p1", position: 1 }),
        row({ id: "draft", live: false }),
      ],
      now,
    );
    assert.deepEqual(result.promos.map((item) => item.id), ["p1", "p2"]);
    assert.deepEqual(result.trending.map((item) => item.id), ["t1"]);
  });

  it("allows only https pages and student screens as links", () => {
    assert.equal(safeHomeLink("https://youtu.be/abc"), "https://youtu.be/abc");
    assert.equal(safeHomeLink("/student/mocks?mock=1"), "/student/mocks?mock=1");
    assert.equal(safeHomeLink("javascript:alert(1)"), null);
    assert.equal(safeHomeLink("http://example.com"), null);
    assert.equal(safeHomeLink("//evil.example"), null);
    assert.equal(safeHomeLink("/studentx"), null);
    assert.equal(safeHomeLink("/admin"), null);
    assert.equal(safeHomeLink(null), null);
  });

  it("falls back to blue for an unknown theme", () => {
    assert.equal(homeSections([row({ theme: "pink" })], now).promos[0].theme, "blue");
  });
});

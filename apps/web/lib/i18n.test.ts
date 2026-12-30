import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  STRINGS,
  courseTitle,
  errorText,
  fullDay,
  greetingKey,
  monthYear,
  serverText,
  shortDay,
  t,
  timelineMeta,
  type I18nKey,
} from "./i18n";

const names = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe("i18n keys (F07)", () => {
  it("returns English and Assamese for the same key", () => {
    assert.equal(t("en", "navHome"), "Home");
    assert.equal(t("as", "navHome"), "ঘৰ");
  });

  it("uses name_as only when the language is Assamese", () => {
    assert.equal(courseTitle("en", "Polity", "ৰাজনীতি"), "Polity");
    assert.equal(courseTitle("as", "Polity", "ৰাজনীতি"), "ৰাজনীতি");
    assert.equal(courseTitle("as", "Polity", null), "Polity");
  });

  it("fills values into a string", () => {
    assert.equal(t("en", "questionOf", { n: 2, total: 5 }), "Question 2 of 5");
    assert.equal(t("as", "questionOf", { n: 2, total: 5 }), "প্ৰশ্ন 2 / 5");
  });

  it("has Assamese for every key, with the same values", () => {
    for (const key of Object.keys(STRINGS.en) as I18nKey[]) {
      assert.ok(STRINGS.as[key]?.trim(), `${key} has no Assamese`);
      assert.deepEqual(names(STRINGS.as[key]), names(STRINGS.en[key]), `${key} has different values`);
    }
  });

  it("uses Assamese letters, not the Bengali ra", () => {
    for (const [key, text] of Object.entries(STRINGS.as)) assert.ok(!text.includes("র"), `${key} uses the Bengali ra`);
  });

  it("translates known server messages and keeps unknown ones", () => {
    assert.equal(serverText("as", "The test has closed."), "পৰীক্ষাটো বন্ধ হৈছে।");
    assert.equal(serverText("as", "Something new"), "Something new");
    assert.equal(serverText("en", "The test has closed."), "The test has closed.");
    assert.equal(errorText("en", null, "submitFailed"), "Could not submit.");
  });

  it("writes India dates in both languages", () => {
    assert.equal(shortDay("en", "2026-12-05"), "5 Dec");
    assert.equal(shortDay("as", "2026-12-05"), "5 ডিচেম্বৰ");
    assert.equal(monthYear("en", "2026-12-19"), "December 2026");
    // 18:30 UTC is midnight of the next day in India.
    assert.equal(fullDay("en", "2027-03-04T18:30:00.000Z"), "5 Mar 2027");
  });

  it("greets by the time in India", () => {
    assert.equal(greetingKey(new Date("2026-12-30T03:00:00Z")), "morning");
    assert.equal(greetingKey(new Date("2026-12-30T08:00:00Z")), "afternoon");
    assert.equal(greetingKey(new Date("2026-12-30T13:00:00Z")), "evening");
  });

  it("builds the timeline line in Assamese", () => {
    const video = { type: "video" as const, meta: "48 min · 2 chapters", durationS: 2880, chapterCount: 2 };
    assert.equal(timelineMeta("en", video), "48 min · 2 chapters");
    assert.equal(timelineMeta("as", video), "48 মিনিট · 2টা অধ্যায়");
  });

  it("is the same file on web and mobile", () => {
    const read = (path: string) => readFileSync(join(__dirname, path), "utf8").replace(/\r\n/g, "\n");
    assert.equal(read("../../mobile/src/i18n.ts"), read("./i18n.ts"));
  });
});

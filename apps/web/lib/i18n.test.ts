import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { courseTitle, t } from "./i18n";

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
});

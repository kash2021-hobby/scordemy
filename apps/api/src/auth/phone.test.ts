import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it("keeps a valid local number", () => {
    assert.equal(normalizePhone("9000000001"), "+919000000001");
  });

  it("accepts a +91 prefix and spaces", () => {
    assert.equal(normalizePhone("+91 90000 00001"), "+919000000001");
  });

  it("rejects numbers that are not Indian mobiles", () => {
    assert.equal(normalizePhone("5000000000"), null);
    assert.equal(normalizePhone("12345"), null);
  });
});

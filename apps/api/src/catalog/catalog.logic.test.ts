import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanName, priceError } from "./catalog.logic";

describe("priceError", () => {
  it("accepts an MRP equal to or above the price", () => {
    assert.equal(priceError(4999, 6999), null);
    assert.equal(priceError(4999, 4999), null);
  });

  it("refuses an MRP below the price", () => {
    assert.equal(priceError(4999, 3999), "MRP cannot be lower than the price.");
  });
});

describe("cleanName", () => {
  it("trims and collapses spaces", () => {
    assert.equal(cleanName("  General   Science "), "General Science");
    assert.equal(cleanName("   "), "");
  });

  it("leaves other values for validation to refuse", () => {
    assert.equal(cleanName(12), 12);
    assert.equal(cleanName(null), null);
  });
});

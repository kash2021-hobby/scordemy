import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pageResult, pageWindow } from "./pagination";

describe("pagination", () => {
  it("defaults to page 1 and 20 rows", () => {
    assert.deepEqual(pageWindow({}), { page: 1, pageSize: 20, skip: 0 });
  });

  it("caps the page size at 100", () => {
    assert.equal(pageWindow({ page: 2, pageSize: 500 }).pageSize, 100);
    assert.equal(pageWindow({ page: 2, pageSize: 500 }).skip, 100);
  });

  it("wraps a page envelope", () => {
    assert.deepEqual(pageResult(["a"], 8, 1, 20), {
      data: ["a"],
      page: 1,
      pageSize: 20,
      total: 8,
    });
  });
});

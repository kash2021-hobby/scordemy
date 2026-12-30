import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pageReporter } from "./page-reporter";

describe("pageReporter", () => {
  it("sends the furthest page only, one request at a time", async () => {
    const calls: number[] = [];
    let release = () => {};
    const reporter = pageReporter((page) => {
      calls.push(page);
      return new Promise<void>((done) => (release = done));
    });
    reporter.reached(1);
    reporter.reached(2);
    reporter.reached(4);
    reporter.reached(3);
    assert.deepEqual(calls, [1]);
    const settled = reporter.settled();
    release();
    await new Promise((r) => setTimeout(r, 0));
    assert.deepEqual(calls, [1, 4]);
    release();
    await settled;
    reporter.reached(2);
    assert.deepEqual(calls, [1, 4]);
  });

  it("tries again on the next page when a request fails", async () => {
    const calls: number[] = [];
    const reporter = pageReporter(async (page) => {
      calls.push(page);
      if (calls.length === 1) throw new Error("offline");
    });
    reporter.reached(1);
    await reporter.settled();
    reporter.reached(2);
    await reporter.settled();
    assert.deepEqual(calls, [1, 2]);
  });
});

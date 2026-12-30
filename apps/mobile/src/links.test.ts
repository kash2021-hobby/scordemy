import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseStudentLink } from "./links";

describe("links that open a student screen", () => {
  it("reads the app link, the web link, the Expo link and a Home card the same way", () => {
    const want = { screen: "watch", courseId: "a", videoId: "b" };
    for (const start of ["scordemy://", "scordemy:///", "scordemy://student/", "https://x.example/student/", "/student/", "exp://192.168.0.2:8081/--/"]) {
      assert.deepEqual(parseStudentLink(`${start}watch?courseId=a&videoId=b`), want, start);
    }
  });

  it("opens each screen", () => {
    assert.deepEqual(parseStudentLink("/student"), { screen: "home" });
    assert.deepEqual(parseStudentLink("scordemy://gk"), { screen: "gk" });
    assert.deepEqual(parseStudentLink("scordemy://mocks?mock=m1"), { screen: "mocks", mockId: "m1" });
    assert.deepEqual(parseStudentLink("scordemy://batch"), { screen: "batch", courseId: undefined });
    assert.deepEqual(parseStudentLink("/student/notes?fileId=f&title=Laws%20of+Motion&pages=4"), {
      screen: "notes",
      fileId: "f",
      title: "Laws of Motion",
      pages: 4,
    });
  });

  it("falls back to the batch when a video link has no video", () => {
    assert.deepEqual(parseStudentLink("/student/watch?courseId=a"), { screen: "batch", courseId: "a" });
  });

  it("ignores everything else", () => {
    for (const bad of [null, "", "scordemy://", "https://x.example/", "https://x.example/admin", "/studentx", "scordemy://admin", "exp://192.168.0.2:8081", "/student/notes", "/student/gk/extra"]) {
      assert.equal(parseStudentLink(bad), null, String(bad));
    }
  });
});

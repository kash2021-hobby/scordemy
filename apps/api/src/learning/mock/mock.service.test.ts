import "reflect-metadata";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AuthPayload } from "../../auth/current-user";
import { MockService } from "./mock.service";

const MINUTE = 60 * 1000;
const student = { sub: "student", role: "student" } as AuthPayload;

type Row = { id: string; mockId: string; userId: string; startedAt: Date; submittedAt: Date | null; answers: object; correct: number; wrong: number; score: number | null; rank: number | null };

/** The service with an in-memory database: one 30-minute test and one attempt at most. */
function setup(options: { closesInMs: number; startedMsAgo?: number; saved?: Record<string, number> }) {
  const now = Date.now();
  const mock = {
    id: "mock", courseId: "course", general: false, minutes: 30, negMark: 0.25, unlockGate: false, passMark: null,
    opensAt: new Date(now - 30 * 24 * 60 * MINUTE), closesAt: new Date(now + options.closesInMs), _count: { questions: 1 },
  };
  const rows: Row[] = [];
  const add = (startedAt: Date, answers: object = {}) => {
    const row: Row = { id: "attempt", mockId: "mock", userId: "student", startedAt, submittedAt: null, answers, correct: 0, wrong: 0, score: null, rank: null };
    rows.push(row);
    return row;
  };
  if (options.startedMsAgo !== undefined) add(new Date(now - options.startedMsAgo), options.saved);
  const question = { id: "q1", text: "?", options: ["a", "b"], difficulty: null, answerIdx: 1, explanation: null, sourcePdfId: null };
  const prisma = {
    mock: { findUnique: async () => mock },
    timelineItem: { findFirst: async () => ({ title: "Motion & Energy" }) },
    question: { findMany: async () => [question] },
    gkChapter: { findMany: async () => [] },
    attempt: {
      findFirst: async () => rows[0] ?? null,
      findMany: async ({ where }: { where: { submittedAt: null | object } }) =>
        rows.filter((row) => (where.submittedAt === null ? !row.submittedAt : row.submittedAt)).map((row) => ({ ...row, mock })),
      create: async () => add(new Date()),
      updateMany: async ({ where, data }: { where: { submittedAt?: null }; data: Partial<Row> }) => {
        if (!rows[0] || (where.submittedAt === null && rows[0].submittedAt)) return { count: 0 };
        Object.assign(rows[0], data);
        return { count: 1 };
      },
    },
  };
  const service = new MockService(
    prisma as never,
    { assertCourse: async () => undefined } as never,
    { emit: async () => undefined } as never,
    { write: async () => undefined } as never,
  );
  return { service, rows };
}

const YEAR = 365 * 24 * 60 * MINUTE;

describe("MockService clock", () => {
  it("starts a 30-minute test at 30:00 even when it stays open for a year", async () => {
    const { service } = setup({ closesInMs: YEAR });
    const reply = (await service.start(student, "mock")) as { remainingSeconds: number };
    assert.ok(reply.remainingSeconds > 1795 && reply.remainingSeconds <= 1800, String(reply.remainingSeconds));
  });

  it("keeps counting while the student is away", async () => {
    const { service } = setup({ closesInMs: YEAR, startedMsAgo: 10 * MINUTE });
    const reply = (await service.start(student, "mock")) as { remainingSeconds: number };
    assert.ok(reply.remainingSeconds > 1195 && reply.remainingSeconds <= 1200, String(reply.remainingSeconds));
  });

  it("gives a late student only the time left before the test closes", async () => {
    const { service } = setup({ closesInMs: 5 * MINUTE });
    const reply = (await service.start(student, "mock")) as { remainingSeconds: number };
    assert.ok(reply.remainingSeconds > 295 && reply.remainingSeconds <= 300, String(reply.remainingSeconds));
  });

  it("refuses a save after the student's 30 minutes", async () => {
    const { service, rows } = setup({ closesInMs: YEAR, startedMsAgo: 31 * MINUTE });
    await assert.rejects(service.save(student, "mock", "attempt", { q1: 1 }));
    assert.deepEqual(rows[0].answers, {});
  });

  it("scores the saved answers when time runs out, dated to the end of the 30 minutes", async () => {
    const { service, rows } = setup({ closesInMs: YEAR, startedMsAgo: 40 * MINUTE, saved: { q1: 1 } });
    assert.equal(await service.settleExpired(), 1);
    assert.equal(rows[0].score, 1);
    assert.equal(rows[0].submittedAt!.getTime(), rows[0].startedAt.getTime() + 30 * MINUTE);
  });

  it("leaves a running attempt alone", async () => {
    const { service, rows } = setup({ closesInMs: YEAR, startedMsAgo: 10 * MINUTE });
    assert.equal(await service.settleExpired(), 0);
    assert.equal(rows[0].submittedAt, null);
  });

  it("does not count answers first sent after the time is up", async () => {
    const { service, rows } = setup({ closesInMs: YEAR, startedMsAgo: 31 * MINUTE });
    await service.submit(student, "mock", "attempt", { q1: 1 });
    assert.equal(rows[0].score, 0);
  });
});

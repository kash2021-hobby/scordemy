import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { AuthPayload } from "../../auth/current-user";
import { AccessService } from "../../access/access.service";
import { EventsService } from "../../events/events.service";
import { PrismaService } from "../../prisma/prisma.service";
import type { AddQuestionDto } from "./mock.dto";
import {
  accuracyOf,
  mockClosesAt,
  mockPhase,
  percentileOf,
  rankOf,
  remainingSeconds,
  reviewOf,
  scoreAttempt,
  weakChaptersOf,
  wrongQuestionIds,
} from "./mock.logic";

type CourseMock = {
  id: string;
  general: boolean;
  courseId: string | null;
  minutes: number;
  negMark: number;
  opensAt: Date | null;
  closesAt: Date | null;
  unlockGate: boolean;
  passMark: number | null;
};

type Attempt = {
  id: string;
  mockId: string;
  userId: string;
  startedAt: Date;
  submittedAt: Date | null;
  answers: unknown;
  correct: number;
  wrong: number;
  score: number | null;
};

/** The answers column is Json — normalise to the answer map shape. */
function answersOf(attempt: { answers: unknown }): Record<string, number | null> {
  return (attempt.answers as Record<string, number | null>) ?? {};
}

/**
 * S06 · Mock test engine (learning track).
 * Server-authoritative timer, autosave, negative marking, submit guard, rank and
 * percentile. Course mocks need a live grant for the owning course (AccessService);
 * general mocks wait on product decision #1, so in Phase 1 only paid students
 * with a live grant may take them.
 */
@Injectable()
export class MockService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly events: EventsService,
  ) {}

  /** Course mocks the student holds access to, in timeline order. Not-yet-released
   *  items stay out (contracts.md), matching the student timeline rule. */
  async listForStudent(user: AuthPayload) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const now = new Date();
    const items = await this.prisma.timelineItem.findMany({
      where: { type: "mock", visible: true, releaseAt: { lte: now } },
      orderBy: { position: "asc" },
      select: { id: true, refId: true, courseId: true, title: true },
    });
    const mocks = await this.prisma.mock.findMany({
      where: { id: { in: items.map((item) => item.refId) } },
      include: { _count: { select: { questions: true } } },
    });
    const mockById = new Map(mocks.map((mock) => [mock.id, mock]));
    const rows: Array<ReturnType<typeof this.present>> = [];
    for (const item of items) {
      const mock = mockById.get(item.refId);
      if (!mock?.courseId) continue;
      try {
        await this.access.assertCourse(user.sub, mock.courseId);
      } catch {
        continue;
      }
      rows.push(this.present(mock, item.title, mock._count.questions, now));
    }
    return rows;
  }

  /** Weekly general tests. Decision #1 is open, so Phase 1 keeps them to students. */
  async listGeneral(user: AuthPayload) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const now = new Date();
    const mocks = await this.prisma.mock.findMany({
      where: { general: true },
      include: { _count: { select: { questions: true } } },
    });
    return mocks.map((mock) => this.present(mock, "Weekly general test", mock._count.questions, now));
  }

  /** Submitted attempts for the profile results chart (S09). */
  async history(user: AuthPayload) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const attempts = await this.prisma.attempt.findMany({
      where: { userId: user.sub, submittedAt: { not: null } },
      orderBy: { submittedAt: "asc" },
      take: 20,
      include: { mock: { select: { general: true } } },
    });
    const titles = await this.prisma.timelineItem.findMany({
      where: { type: "mock", refId: { in: attempts.map((row) => row.mockId) } },
      select: { refId: true, title: true },
    });
    const titleBy = new Map(titles.map((row) => [row.refId, row.title]));
    return attempts.map((row) => ({
      attemptId: row.id,
      mockId: row.mockId,
      title: titleBy.get(row.mockId) ?? (row.mock.general ? "Weekly general test" : "Mock test"),
      score: row.score ?? 0,
      submittedAt: row.submittedAt?.toISOString() ?? null,
    }));
  }

  /** Open the test: create the attempt (or resume it), return questions without answer keys. */
  async start(user: AuthPayload, mockId: string) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const mock = await this.loadMock(mockId);
    await this.assertCanTake(user, mock);

    const existing = await this.prisma.attempt.findFirst({ where: { mockId, userId: user.sub } });
    if (existing?.submittedAt) {
      return this.result(user, existing.id);
    }
    if (mockPhase(mock, new Date()) === "closed") {
      throw this.badRequest("The test has closed.");
    }

    let attempt = existing ?? null;
    if (!attempt) {
      attempt = await this.prisma.attempt.create({ data: { mockId, userId: user.sub } });
      await this.events.emit(user.sub, "mock", { mockId, phase: "start" });
    }

    const questions = await this.prisma.question.findMany({
      where: { mockId, approved: true },
      orderBy: { position: "asc" },
      select: { id: true, text: true, options: true, difficulty: true },
    });
    if (questions.length === 0) {
      throw this.badRequest("This test has no questions yet.");
    }
    const now = new Date();
    return {
      mock: {
        id: mock.id,
        title: mock.title ?? "Mock test",
        general: mock.general,
        minutes: mock.minutes,
        negMark: mock.negMark,
      },
      attemptId: attempt.id,
      questions: questions.map((question) => ({
        id: question.id,
        text: question.text,
        options: question.options as string[],
        difficulty: question.difficulty,
      })),
      answers: answersOf(attempt),
      closesAt: mockClosesAt(mock).toISOString(),
      serverNow: now.toISOString(),
      remainingSeconds: remainingSeconds(mock, now),
      submitted: false,
    };
  }

  /** Autosave. Runs silently from the client every few answers. */
  async save(user: AuthPayload, mockId: string, attemptId: string, answers: Record<string, number | null>) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    await this.loadMock(mockId);
    const attempt = await this.loadAttempt(mockId, user.sub, attemptId);
    if (attempt.submittedAt) {
      throw this.badRequest("This attempt is already submitted.");
    }
    await this.persistAnswers(mockId, attempt, answers);
    return { savedAt: new Date().toISOString() };
  }

  /** Final submit. After closes_at only what is already saved counts. */
  async submit(user: AuthPayload, mockId: string, attemptId: string, answers: Record<string, number | null>) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const mock = await this.loadMock(mockId);
    const attempt = await this.loadAttempt(mockId, user.sub, attemptId);
    if (attempt.submittedAt) {
      return this.result(user, attempt.id);
    }

    const now = new Date();
    const closed = mockPhase(mock, now) === "closed";
    // After the clock, only what is already saved counts.
    const finalAnswers = closed ? answersOf(attempt) : answers;

    const questions = await this.prisma.question.findMany({
      where: { mockId, approved: true },
      select: { id: true, answerIdx: true },
    });
    const correctKey = Object.fromEntries(questions.map((question) => [question.id, question.answerIdx]));
    const { correct, wrong, score } = scoreAttempt(finalAnswers, correctKey, mock.negMark);

    const others = await this.prisma.attempt.findMany({
      where: { mockId, submittedAt: { not: null } },
      select: { score: true },
    });
    const allScores = others.map((row) => row.score ?? 0);
    const rank = rankOf(score, allScores);

    const updated = await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: {
        submittedAt: now,
        answers: finalAnswers,
        correct,
        wrong,
        score,
        rank,
      },
    });
    await this.events.emit(user.sub, "mock", { mockId, phase: "submit", score });
    return this.result(user, updated.id);
  }

  /**
   * Re-read a submitted attempt (results page). Rank/percentile are recomputed live
   * (Handbook 6.6 "on close + every 5 min while open"), and weak chapters + a
   * review list are derived from the wrong answers.
   */
  async result(user: AuthPayload, attemptId: string) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const attempt = await this.prisma.attempt.findFirst({
      where: { id: attemptId, userId: user.sub },
    });
    if (!attempt) throw new NotFoundException({ code: "NOT_FOUND", message: "Attempt not found." });
    if (!attempt.submittedAt) {
      throw this.badRequest("This attempt has not been submitted yet.");
    }
    const mock = await this.loadMock(attempt.mockId);
    const score = attempt.score ?? 0;

    // Live leaderboard position over everyone who has submitted.
    const others = await this.prisma.attempt.findMany({
      where: { mockId: attempt.mockId, submittedAt: { not: null } },
      select: { score: true },
    });
    const allScores = others.map((row) => row.score ?? 0);
    const liveRank = rankOf(score, allScores);
    const livePercentile = percentileOf(score, allScores);

    // Wrong answers → weak chapters + a per-question review list.
    const reviewQuestions = await this.prisma.question.findMany({
      where: { mockId: attempt.mockId, approved: true },
      select: { id: true, text: true, options: true, answerIdx: true, explanation: true, sourcePdfId: true },
    });
    const titles = await this.prisma.gkChapter.findMany({ select: { pdfId: true, title: true } });
    const chapterTitleByPdf: Record<string, string> = {};
    for (const row of titles) {
      if (row.pdfId) chapterTitleByPdf[row.pdfId] = row.title;
    }
    const finalAnswers = answersOf(attempt);
    const correctKey = Object.fromEntries(reviewQuestions.map((question) => [question.id, question.answerIdx]));
    const wrongIds = wrongQuestionIds(finalAnswers, correctKey);
    const weakChapters = weakChaptersOf(
      reviewQuestions.map((question) => ({ id: question.id, sourcePdfId: question.sourcePdfId })),
      wrongIds,
      chapterTitleByPdf,
    );
    const review = reviewOf(
      reviewQuestions.map((question) => ({
        id: question.id,
        text: question.text,
        options: question.options as string[],
        answerIdx: question.answerIdx,
        explanation: question.explanation,
        sourcePdfId: question.sourcePdfId,
      })),
      finalAnswers,
      wrongIds,
    );

    return {
      attempt: {
        id: attempt.id,
        mockId: attempt.mockId,
        mockTitle: mock.title ?? "Mock test",
        submittedAt: attempt.submittedAt.toISOString(),
        correct: attempt.correct,
        wrong: attempt.wrong,
        score,
        rank: liveRank,
        percentile: livePercentile,
        accuracy: accuracyOf(attempt.correct, attempt.wrong),
        attemptsCount: allScores.length,
        negMark: mock.negMark,
        weakChapters,
        review,
      },
    };
  }

  /** Admin creates a manual question. Manual questions are approved by definition. */
  async addQuestion(actorId: string, mockId: string, body: AddQuestionDto) {
    await this.loadMock(mockId);
    const options = body.options;
    if (body.answerIdx >= options.length) {
      throw this.badRequest("answerIdx must point inside options.");
    }
    const max = await this.prisma.question.aggregate({ where: { mockId }, _max: { position: true } });
    const row = await this.prisma.question.create({
      data: {
        mockId,
        text: body.text.trim(),
        options,
        answerIdx: body.answerIdx,
        explanation: body.explanation?.trim() || null,
        difficulty: body.difficulty?.trim() || null,
        position: body.position ?? (max._max.position ?? 0) + 1,
        approved: true,
      },
    });
    await this.events.emit(actorId, "mock", { mockId, phase: "question.add", questionId: row.id });
    return { id: row.id, position: row.position };
  }

  // --- internals -----------------------------------------------------------

  private present(
    mock: CourseMock & { _count?: { questions: number } },
    title: string | null | undefined,
    questionCount: number,
    now: Date,
  ) {
    const phase = mockPhase(mock, now);
    return {
      id: mock.id,
      title: title ?? "Mock test",
      general: mock.general,
      minutes: mock.minutes,
      negMark: mock.negMark,
      questionCount,
      opensAt: mock.opensAt?.toISOString() ?? null,
      closesAt: mockClosesAt(mock).toISOString(),
      phase,
      remainingSeconds: phase === "open" ? remainingSeconds(mock, now) : 0,
      unlockGate: mock.unlockGate,
    };
  }

  private async loadMock(mockId: string) {
    const [mock, item] = await Promise.all([
      this.prisma.mock.findUnique({
        where: { id: mockId },
        include: { _count: { select: { questions: true } } },
      }),
      this.prisma.timelineItem.findFirst({
        where: { type: "mock", refId: mockId },
        select: { title: true },
      }),
    ]);
    if (!mock) throw new NotFoundException({ code: "NOT_FOUND", message: "Mock not found." });
    return { ...mock, title: item?.title ?? null, questionCount: mock._count.questions };
  }

  private async loadAttempt(mockId: string, userId: string, attemptId: string) {
    const attempt = await this.prisma.attempt.findFirst({ where: { id: attemptId, mockId, userId } });
    if (!attempt) throw new NotFoundException({ code: "NOT_FOUND", message: "Attempt not found." });
    return attempt;
  }

  /** Drop unknown question keys and out-of-range options so the map stays bounded. */
  private async persistAnswers(mockId: string, attempt: Attempt, answers: Record<string, number | null>) {
    const questionIds = await this.prisma.question.findMany({
      where: { mockId },
      select: { id: true },
    });
    const ids = new Set(questionIds.map((question) => question.id));
    const clean: Record<string, number | null> = {};
    for (const [key, value] of Object.entries(answers)) {
      if (!ids.has(key)) continue;
      if (value === null || value === undefined) continue;
      if (!Number.isInteger(value) || value < 0 || value > 3) continue;
      clean[key] = value;
    }
    await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: { answers: clean as unknown as Prisma.InputJsonValue },
    });
  }

  /**
   * Course mocks: a live grant for the owning course or its batch.
   * General mocks: decision #1 (docs/decisions.md) is open, so Phase 1 keeps
   * them to paid students with a live grant — free users are not granted them.
   */
  private async assertCanTake(user: AuthPayload, mock: CourseMock) {
    if (mock.courseId) {
      await this.access.assertCourse(user.sub, mock.courseId);
      return;
    }
    const plan = (await this.prisma.user.findUnique({ where: { id: user.sub }, select: { plan: true } }))?.plan;
    if (plan !== "paid") {
      throw this.forbidden("The weekly test opens for paid batches first.");
    }
    if (!(await this.access.hasAnyLiveGrant(user.sub))) {
      throw this.forbidden("Your batch access is not active.");
    }
  }

  private badRequest(message: string) {
    return new BadRequestException({ code: "VALIDATION", message });
  }

  private forbidden(message: string) {
    return new ForbiddenException({ code: "NO_ACCESS", message });
  }
}

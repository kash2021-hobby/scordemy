import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { Prisma, type Question } from "@prisma/client";
import type { AuthPayload } from "../../auth/current-user";
import { AccessService } from "../../access/access.service";
import { AuditService } from "../../audit/audit.service";
import { EventsService } from "../../events/events.service";
import { PrismaService } from "../../prisma/prisma.service";
import type { AddQuestionDto, PatchMockDto, PatchQuestionDto } from "./mock.dto";
import {
  accuracyOf,
  attemptDeadline,
  finalSubmission,
  mockClosesAt,
  mockPhase,
  percentileOf,
  questionError,
  rankOf,
  remainingSeconds,
  reviewOf,
  scoreAttempt,
  weakChaptersOf,
  windowError,
  wrongQuestionIds,
} from "./mock.logic";

/** How often tests that ran out of time are scored. */
const SETTLE_JOB_MS = 60 * 1000;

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
export class MockService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MockService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly events: EventsService,
    private readonly audit: AuditService,
  ) {}

  onModuleInit() {
    if (process.env.SKIP_DB_CONNECT === "1") return;
    void this.runSettleJob();
    this.timer = setInterval(() => void this.runSettleJob(), SETTLE_JOB_MS);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /** Course mocks the student holds access to, in timeline order. Not-yet-released
   *  items stay out (contracts.md), matching the student timeline rule. */
  async listForStudent(user: AuthPayload) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    await this.settleExpired({ userId: user.sub });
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
    return this.withAttemptStatus(user.sub, rows);
  }

  /** Weekly general tests. Decision #1 is open, so Phase 1 keeps them to students. */
  async listGeneral(user: AuthPayload) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    await this.settleExpired({ userId: user.sub });
    const now = new Date();
    const mocks = await this.prisma.mock.findMany({
      where: { general: true },
      include: { _count: { select: { questions: true } } },
    });
    return this.withAttemptStatus(
      user.sub,
      mocks.map((mock) => this.present(mock, "Weekly general test", mock._count.questions, now)),
    );
  }

  /** Submitted attempts for the profile results chart (S09). */
  async history(user: AuthPayload) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    await this.settleExpired({ userId: user.sub });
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
    const counts = attempts.length
      ? await this.prisma.question.groupBy({
          by: ["mockId"],
          where: { mockId: { in: attempts.map((row) => row.mockId) }, approved: true },
          _count: { _all: true },
        })
      : [];
    const countBy = new Map(counts.map((row) => [row.mockId, row._count._all]));
    return attempts.map((row) => {
      const questionCount = countBy.get(row.mockId) ?? 0;
      const score = row.score ?? 0;
      return {
        attemptId: row.id,
        mockId: row.mockId,
        title: titleBy.get(row.mockId) ?? (row.mock.general ? "Weekly general test" : "Mock test"),
        score,
        questionCount,
        percent: questionCount > 0 ? Math.round((score / questionCount) * 100) : null,
        rank: row.rank,
        submittedAt: row.submittedAt?.toISOString() ?? null,
      };
    });
  }

  /** Admin mock list for the Phase 1 console. Creating tests with AI is a later phase. */
  async listAdmin() {
    const now = new Date();
    const mocks = await this.prisma.mock.findMany({
      include: { _count: { select: { questions: true } }, course: { select: { name: true } } },
      orderBy: [{ opensAt: "desc" }, { minutes: "asc" }],
    });
    const titles = await this.prisma.timelineItem.findMany({
      where: { type: "mock", refId: { in: mocks.map((row) => row.id) } },
      select: { refId: true, title: true },
    });
    const titleBy = new Map(titles.map((row) => [row.refId, row.title]));
    return mocks.map((mock) => ({
      ...this.present(mock, titleBy.get(mock.id) ?? (mock.general ? "Weekly general test" : mock.course?.name), mock._count.questions, now),
      courseName: mock.course?.name ?? null,
      passMark: mock.passMark,
    }));
  }

  /** Open the test: create the attempt (or resume it), return questions without answer keys. */
  async start(user: AuthPayload, mockId: string) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const mock = await this.loadMock(mockId);
    await this.assertCanTake(user, mock);
    await this.settleExpired({ userId: user.sub, mockId });

    const existing = await this.prisma.attempt.findFirst({ where: { mockId, userId: user.sub } });
    if (existing?.submittedAt) {
      return this.result(user, existing.id);
    }
    if (mockPhase(mock, new Date()) === "closed") {
      throw this.badRequest("The test has closed.");
    }

    const questions = await this.prisma.question.findMany({
      where: { mockId, approved: true },
      orderBy: { position: "asc" },
      select: { id: true, text: true, options: true, difficulty: true },
    });
    if (questions.length === 0) {
      throw this.badRequest("This test has no questions yet.");
    }

    let attempt = existing ?? null;
    if (!attempt) {
      attempt = await this.prisma.attempt.create({ data: { mockId, userId: user.sub } });
      await this.events.emit(user.sub, "mock", { mockId, phase: "start" });
    }
    const now = new Date();
    const deadline = attemptDeadline(mock, attempt.startedAt);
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
      closesAt: deadline.toISOString(),
      serverNow: now.toISOString(),
      remainingSeconds: Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / 1000)),
      submitted: false,
    };
  }

  /** Autosave. Runs silently from the client every few answers. */
  async save(user: AuthPayload, mockId: string, attemptId: string, answers: Record<string, number | null>) {
    if (user.role !== "student") throw this.forbidden("Students only.");
    const mock = await this.loadMock(mockId);
    const attempt = await this.loadAttempt(mockId, user.sub, attemptId);
    if (attempt.submittedAt) {
      throw this.badRequest("This attempt is already submitted.");
    }
    if (attemptDeadline(mock, attempt.startedAt).getTime() < Date.now()) {
      throw this.badRequest("Your time is up.");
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

    const { answers: finalAnswers, submittedAt } = finalSubmission(
      attemptDeadline(mock, attempt.startedAt),
      answersOf(attempt),
      answers,
      new Date(),
    );
    await this.finalise(attempt, mock, finalAnswers, submittedAt);
    return this.result(user, attempt.id);
  }

  private async runSettleJob() {
    try {
      const settled = await this.settleExpired();
      if (settled > 0) this.logger.log(`Scored ${settled} attempt(s) that ran out of time`);
    } catch (error) {
      this.logger.error(error instanceof Error ? error.stack : error);
    }
  }

  /**
   * Score attempts whose time ran out before the student submitted (app closed,
   * phone off, no network). The answers saved before the deadline are what counts.
   */
  async settleExpired(scope: { userId?: string; mockId?: string } = {}) {
    const now = new Date();
    const open = await this.prisma.attempt.findMany({
      where: {
        ...scope,
        submittedAt: null,
        mock: { questions: { some: { approved: true } } },
      },
      include: { mock: true },
    });
    let settled = 0;
    for (const attempt of open) {
      const deadline = attemptDeadline(attempt.mock, attempt.startedAt);
      if (deadline.getTime() >= now.getTime()) continue;
      if (await this.finalise(attempt, attempt.mock, answersOf(attempt), deadline, true)) settled += 1;
    }
    return settled;
  }

  /** Score an attempt once. Returns false when it was already submitted. */
  private async finalise(
    attempt: { id: string; userId: string },
    mock: { id: string; negMark: number },
    answers: Record<string, number | null>,
    submittedAt: Date,
    auto = false,
  ): Promise<boolean> {
    const questions = await this.prisma.question.findMany({
      where: { mockId: mock.id, approved: true },
      select: { id: true, answerIdx: true },
    });
    const correctKey = Object.fromEntries(questions.map((question) => [question.id, question.answerIdx]));
    const { correct, wrong, score } = scoreAttempt(answers, correctKey, mock.negMark);

    const others = await this.prisma.attempt.findMany({
      where: { mockId: mock.id, submittedAt: { not: null } },
      select: { score: true },
    });
    const rank = rankOf(score, others.map((row) => row.score ?? 0));

    // Only the first submit lands, whether it is the student's or the job's.
    const { count } = await this.prisma.attempt.updateMany({
      where: { id: attempt.id, submittedAt: null },
      data: { submittedAt, answers: answers as Prisma.InputJsonValue, correct, wrong, score, rank },
    });
    if (count === 0) return false;
    await this.events.emit(attempt.userId, "mock", { mockId: mock.id, phase: "submit", score, auto });
    return true;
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
        questionCount: reviewQuestions.length,
        skipped: Math.max(0, reviewQuestions.length - (attempt.correct ?? 0) - (attempt.wrong ?? 0)),
        weakChapters,
        review,
      },
    };
  }

  /** Admin: one mock with its questions and answer key. */
  async adminDetail(mockId: string) {
    const mock = await this.loadMock(mockId);
    const [questions, attempts, course] = await Promise.all([
      this.prisma.question.findMany({ where: { mockId }, orderBy: [{ position: "asc" }, { id: "asc" }] }),
      this.prisma.attempt.count({ where: { mockId } }),
      mock.courseId ? this.prisma.course.findUnique({ where: { id: mock.courseId }, select: { name: true } }) : null,
    ]);
    return {
      id: mock.id,
      title: mock.title ?? "Mock test",
      courseName: course?.name ?? null,
      ...this.settingsOf(mock),
      phase: mockPhase(mock, new Date()),
      attempts,
      questions: questions.map((question) => this.presentQuestion(question)),
    };
  }

  /** Admin sets when the mock can be taken and how it is marked. */
  async updateMock(actorId: string, mockId: string, body: PatchMockDto) {
    const mock = await this.loadMock(mockId);
    await this.assertNotStarted(mockId);
    const time = (value: string | null | undefined, current: Date | null) =>
      value === undefined ? current : value ? new Date(value) : null;
    const next = {
      minutes: body.minutes ?? mock.minutes,
      negMark: body.negMark ?? mock.negMark,
      opensAt: time(body.opensAt, mock.opensAt),
      closesAt: time(body.closesAt, mock.closesAt),
    };
    const problem = windowError(next);
    if (problem) throw this.badRequest(problem);
    await this.prisma.mock.update({ where: { id: mockId }, data: next });
    await this.audit.write(actorId, "mock.update", mockId, this.settingsOf(mock), this.settingsOf(next));
    return this.adminDetail(mockId);
  }

  /** Admin creates a manual question. Manual questions are approved by definition. */
  async addQuestion(actorId: string, mockId: string, body: AddQuestionDto) {
    await this.loadMock(mockId);
    const text = body.text.trim();
    const problem = (text ? null : "Write the question.") ?? questionError(body.options, body.answerIdx);
    if (problem) throw this.badRequest(problem);
    await this.assertNotStarted(mockId);
    const max = await this.prisma.question.aggregate({ where: { mockId }, _max: { position: true } });
    const row = await this.prisma.question.create({
      data: {
        mockId,
        text,
        options: body.options.map((option) => option.trim()),
        answerIdx: body.answerIdx,
        explanation: body.explanation?.trim() || null,
        difficulty: body.difficulty?.trim() || null,
        position: body.position ?? (max._max.position ?? 0) + 1,
        approved: true,
      },
    });
    await this.audit.write(actorId, "question.create", row.id, undefined, this.presentQuestion(row));
    return this.adminDetail(mockId);
  }

  /** Wording can be fixed at any time. The answer key is fixed once a student has started. */
  async updateQuestion(actorId: string, mockId: string, questionId: string, body: PatchQuestionDto) {
    const current = await this.loadQuestion(mockId, questionId);
    const text = body.text === undefined ? current.text : body.text.trim();
    const options = body.options?.map((option) => option.trim()) ?? (current.options as string[]);
    const answerIdx = body.answerIdx ?? current.answerIdx;
    const problem = (text ? null : "Write the question.") ?? questionError(options, answerIdx);
    if (problem) throw this.badRequest(problem);
    if (answerIdx !== current.answerIdx) await this.assertNotStarted(mockId);
    const row = await this.prisma.question.update({
      where: { id: questionId },
      data: {
        text,
        options,
        answerIdx,
        explanation: body.explanation === undefined ? undefined : body.explanation?.trim() || null,
        difficulty: body.difficulty === undefined ? undefined : body.difficulty?.trim() || null,
      },
    });
    await this.audit.write(actorId, "question.update", row.id, this.presentQuestion(current), this.presentQuestion(row));
    return this.adminDetail(mockId);
  }

  async removeQuestion(actorId: string, mockId: string, questionId: string) {
    const current = await this.loadQuestion(mockId, questionId);
    await this.assertNotStarted(mockId);
    await this.prisma.question.delete({ where: { id: questionId } });
    await this.audit.write(actorId, "question.delete", questionId, this.presentQuestion(current));
    return this.adminDetail(mockId);
  }

  // --- internals -----------------------------------------------------------

  /** Scores must stay comparable, so the test cannot change under students who took it. */
  private async assertNotStarted(mockId: string) {
    const started = await this.prisma.attempt.count({ where: { mockId } });
    if (started > 0) {
      throw this.badRequest("A student has already started this mock. Only the wording can still be fixed.");
    }
  }

  private async loadQuestion(mockId: string, questionId: string) {
    const question = await this.prisma.question.findFirst({ where: { id: questionId, mockId } });
    if (!question) throw new NotFoundException({ code: "NOT_FOUND", message: "Question not found." });
    return question;
  }

  private presentQuestion(question: Question) {
    return {
      id: question.id,
      position: question.position,
      text: question.text,
      options: question.options as string[],
      answerIdx: question.answerIdx,
      explanation: question.explanation,
      difficulty: question.difficulty,
      approved: question.approved,
    };
  }

  private settingsOf(mock: { minutes: number; negMark: number; opensAt: Date | null; closesAt: Date | null }) {
    return {
      minutes: mock.minutes,
      negMark: mock.negMark,
      opensAt: mock.opensAt?.toISOString() ?? null,
      closesAt: mock.closesAt?.toISOString() ?? null,
    };
  }

  /** Adds where this student stands on each mock, so the list can offer Start, Resume or Result. */
  private async withAttemptStatus<T extends { id: string }>(userId: string, rows: T[]) {
    const attempts = await this.prisma.attempt.findMany({
      where: { userId, mockId: { in: rows.map((row) => row.id) } },
      select: { mockId: true, submittedAt: true },
    });
    const byMock = new Map(attempts.map((row) => [row.mockId, row.submittedAt ? "submitted" : "started"] as const));
    return rows.map((row) => ({ ...row, attemptStatus: byMock.get(row.id) ?? ("none" as const) }));
  }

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
    return { ...mock, title: item?.title ?? (mock.general ? "Weekly general test" : null), questionCount: mock._count.questions };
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
    // A save that arrives during submit must not change a scored attempt.
    await this.prisma.attempt.updateMany({
      where: { id: attempt.id, submittedAt: null },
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

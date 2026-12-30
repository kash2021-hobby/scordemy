export type MockShape = {
  minutes: number;
  negMark: number;
  questions: number;
};

export type AnswerMap = Record<string, number | null>;

/** Handbook 6.6: score = correct − neg × wrong; skipped questions count 0. */
export function scoreAttempt(
  answers: AnswerMap,
  correctKey: Record<string, number>,
  negMark: number,
): { correct: number; wrong: number; score: number } {
  let correct = 0;
  let wrong = 0;
  for (const [questionId, choice] of Object.entries(answers)) {
    if (choice === null || choice === undefined) continue;
    if (Object.prototype.hasOwnProperty.call(correctKey, questionId)) {
      if (choice === correctKey[questionId]) correct += 1;
      else wrong += 1;
    }
  }
  return { correct, wrong, score: correct - negMark * wrong };
}

/** Handbook 6.6: ties share a rank — rank = 1 + the number of attempts strictly above. */
export function rankOf(mine: number, allScores: number[]): number {
  return 1 + allScores.filter((score) => score > mine).length;
}

/** Handbook 6.6: percentile = share of attempts strictly below. */
export function percentileOf(mine: number, allScores: number[]): number {
  if (allScores.length === 0) return 0;
  return Math.round((allScores.filter((score) => score < mine).length / allScores.length) * 100);
}

/** Accuracy over answered questions only; a fully skipped attempt has no accuracy. */
export function accuracyOf(correct: number, wrong: number): number | null {
  if (correct + wrong === 0) return null;
  return Math.round((correct / (correct + wrong)) * 100);
}

export function mmss(totalSeconds: number): string {
  const value = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** The mock's end instant: closes_at when set, else opens_at + minutes, else now. */
export function mockClosesAt(mock: { opensAt: Date | null; closesAt: Date | null; minutes: number }): Date {
  if (mock.closesAt) return mock.closesAt;
  if (mock.opensAt) return new Date(mock.opensAt.getTime() + mock.minutes * 60 * 1000);
  return new Date();
}

export type MockPhase = "not-open" | "open" | "closed";

export function mockPhase(mock: { opensAt: Date | null; closesAt: Date | null; minutes: number }, now: Date): MockPhase {
  if (mock.opensAt && mock.opensAt.getTime() > now.getTime()) return "not-open";
  return mockClosesAt(mock).getTime() < now.getTime() ? "closed" : "open";
}

/**
 * When one student's time is up: their own start plus the mock's minutes, but
 * never after the mock closes. A mock with no opening or closing time can be
 * taken any day, so only the student's own minutes count.
 */
export function attemptDeadline(
  mock: { opensAt: Date | null; closesAt: Date | null; minutes: number },
  startedAt: Date,
): Date {
  const own = new Date(startedAt.getTime() + mock.minutes * 60 * 1000);
  if (!mock.closesAt && !mock.opensAt) return own;
  const close = mockClosesAt(mock);
  return close.getTime() < own.getTime() ? close : own;
}

/**
 * What a submission counts. While the student has time left, the answers sent
 * with it. After the deadline, only what was already saved, and the attempt is
 * dated to the deadline.
 */
export function finalSubmission(
  deadline: Date,
  saved: AnswerMap,
  sent: AnswerMap,
  now: Date,
): { answers: AnswerMap; submittedAt: Date } {
  if (deadline.getTime() < now.getTime()) return { answers: saved, submittedAt: deadline };
  return { answers: sent, submittedAt: now };
}

/** Problem with a hand-written question, or null. */
export function questionError(options: string[], answerIdx: number): string | null {
  const clean = options.map((option) => option.trim());
  if (clean.some((option) => !option)) return "Fill in all four options.";
  if (new Set(clean.map((option) => option.toLowerCase())).size !== clean.length) return "Two options are the same.";
  if (answerIdx < 0 || answerIdx >= clean.length) return "Mark the correct option.";
  return null;
}

/** Problem with when a mock can be taken, or null. */
export function windowError(mock: { opensAt: Date | null; closesAt: Date | null; minutes: number }): string | null {
  if (!mock.closesAt) return null;
  if (!mock.opensAt) return "Set an opening time before a closing time.";
  if (mock.closesAt.getTime() < mock.opensAt.getTime() + mock.minutes * 60 * 1000) {
    return "The mock must stay open for at least its full duration.";
  }
  return null;
}

/**
 * Server-authoritative countdown. The client renders from this clock, never from
 * its own local timer — closing the app does not stop it.
 */
export function remainingSeconds(mock: { opensAt: Date | null; closesAt: Date | null; minutes: number }, now: Date): number {
  return Math.max(0, Math.ceil((mockClosesAt(mock).getTime() - now.getTime()) / 1000));
}

/** A question carrying just enough for the result screen to review a wrong answer. */
export type ReviewQuestion = {
  id: string;
  text: string;
  options: string[];
  answerIdx: number;
  explanation: string | null;
  sourcePdfId: string | null;
};

/** The ids of questions the student got wrong (skips are not "wrong"). */
export function wrongQuestionIds(
  answers: AnswerMap,
  correctKey: Record<string, number>,
): string[] {
  return Object.entries(answers)
    .filter(
      ([questionId, choice]) =>
        choice !== null &&
        choice !== undefined &&
        Object.prototype.hasOwnProperty.call(correctKey, questionId) &&
        choice !== correctKey[questionId],
    )
    .map(([questionId]) => questionId);
}

/**
 * Handbook 6.6 — weak chapters = chapters of the wrongly answered questions, mapped
 * through `question.source_pdf_id → chapter title`. Questions without a source are
 * skipped. Returns a de-duplicated list in first-seen order.
 */
export function weakChaptersOf(
  questions: Array<Pick<ReviewQuestion, "id" | "sourcePdfId">>,
  wrongIds: string[],
  chapterTitleByPdf: Record<string, string>,
): string[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const questionId of wrongIds) {
    const question = byId.get(questionId);
    if (!question?.sourcePdfId) continue;
    const title = chapterTitleByPdf[question.sourcePdfId];
    if (title && !seen.has(title)) {
      seen.add(title);
      out.push(title);
    }
  }
  return out;
}

/** One entry per wrongly answered question, for the "review your answers" list. */
export function reviewOf(
  questions: ReviewQuestion[],
  answers: AnswerMap,
  wrongIds: string[],
): Array<{
  questionId: string;
  text: string;
  chosen: number | null;
  correctText: string;
  explanation: string | null;
}> {
  const byId = new Map(questions.map((question) => [question.id, question]));
  return wrongIds
    .map((questionId) => {
      const question = byId.get(questionId);
      if (!question) return null;
      const chosen = answers[questionId] ?? null;
      return {
        questionId,
        text: question.text,
        chosen,
        correctText: question.options[question.answerIdx] ?? "",
        explanation: question.explanation,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);
}

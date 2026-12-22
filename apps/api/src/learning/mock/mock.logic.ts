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
 * Server-authoritative countdown. The client renders from this clock, never from
 * its own local timer — closing the app does not stop it.
 */
export function remainingSeconds(mock: { opensAt: Date | null; closesAt: Date | null; minutes: number }, now: Date): number {
  return Math.max(0, Math.ceil((mockClosesAt(mock).getTime() - now.getTime()) / 1000));
}

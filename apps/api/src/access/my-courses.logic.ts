import { grantAllows, type GrantView } from "./access.logic";

export type OwnedCourse = { id: string; batchId: string };

/** Courses a student can open now. Uses the same rule as `assertCourse`. */
export function coursesWithAccess<T extends OwnedCourse>(courses: T[], grants: GrantView[], now: Date): T[] {
  return courses.filter((course) => grantAllows(grants, course.id, course.batchId, now));
}

/** The course to open first: the one watched last, or the first in the list. */
export function defaultCourseId(courses: OwnedCourse[], lastWatchedCourseId: string | null): string | null {
  if (lastWatchedCourseId && courses.some((course) => course.id === lastWatchedCourseId)) return lastWatchedCourseId;
  return courses[0]?.id ?? null;
}

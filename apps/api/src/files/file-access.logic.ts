export type TimelinePdfRef = {
  visible: boolean;
  releaseAt: Date | null;
};

export type GkChapterAccess = {
  publishedAt: Date | null;
  audience: string;
};

/** A timeline PDF is readable only after the item is visible and its release time has passed. */
export function timelinePdfReleased(item: TimelinePdfRef, now: Date): boolean {
  if (!item.visible) return false;
  if (item.releaseAt && item.releaseAt.getTime() > now.getTime()) return false;
  return true;
}

/**
 * Published GK chapters with audience `all` are open to any signed-in student.
 * Audience `paid` needs a live grant. Unpublished chapters stay closed.
 */
export function gkChapterReadable(chapter: GkChapterAccess, hasLiveGrant: boolean): boolean {
  if (!chapter.publishedAt) return false;
  if (chapter.audience === "all") return true;
  if (chapter.audience === "paid") return hasLiveGrant;
  return false;
}

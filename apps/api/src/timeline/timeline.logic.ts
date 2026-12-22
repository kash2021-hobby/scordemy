export type TimelineKind = "video" | "pdf" | "session" | "mock";

export type GateItem = {
  id: string;
  type: TimelineKind;
  refId: string;
  visible: boolean;
  releaseAt: Date | null;
  unlockGate?: boolean;
};

export function itemReleased(item: { visible: boolean; releaseAt: Date | null }, now: Date): boolean {
  if (!item.visible) return false;
  if (item.releaseAt && item.releaseAt.getTime() > now.getTime()) return false;
  return true;
}

export function itemStatus(
  item: { visible: boolean; releaseAt: Date | null },
  now: Date,
): "Live" | "Scheduled" | "Draft" {
  if (!item.visible) return "Draft";
  if (item.releaseAt && item.releaseAt.getTime() > now.getTime()) return "Scheduled";
  return "Live";
}

/**
 * A video is locked when an earlier mock on the same timeline has unlock_gate
 * and the student has not submitted that mock. pass_mark is stored but not
 * enforced while the product decision is open.
 */
export function lockedVideoIds(items: GateItem[], submittedMockIds: Set<string>, now: Date): Set<string> {
  const locked = new Set<string>();
  let gateOpen = false;
  for (const item of items) {
    if (!itemReleased(item, now) && item.type !== "mock") continue;
    if (item.type === "mock" && item.unlockGate && itemReleased(item, now) && !submittedMockIds.has(item.refId)) {
      gateOpen = true;
      continue;
    }
    if (item.type === "video" && gateOpen) locked.add(item.refId);
  }
  return locked;
}

export function courseCompletionPct(
  videos: Array<{ durationS: number; fraction: number }>,
): number {
  const total = videos.reduce((sum, video) => sum + Math.max(video.durationS, 0), 0);
  if (total === 0) return 0;
  const watched = videos.reduce(
    (sum, video) => sum + Math.max(video.durationS, 0) * Math.min(Math.max(video.fraction, 0), 1),
    0,
  );
  return Math.round((watched / total) * 100);
}

export function videoDone(fraction: number): boolean {
  return fraction >= 0.9;
}

export type GrantView = {
  scopeType: "batch" | "course";
  scopeId: string;
  until: Date;
  revokedAt: Date | null;
};

/** Handbook rule: a live grant for the course or its batch, not revoked, still before `until`. */
export function grantAllows(
  grants: GrantView[],
  courseId: string,
  batchId: string,
  now: Date,
): boolean {
  return grants.some((grant) => {
    if (grant.revokedAt) return false;
    if (grant.until.getTime() < now.getTime()) return false;
    if (grant.scopeType === "course" && grant.scopeId === courseId) return true;
    if (grant.scopeType === "batch" && grant.scopeId === batchId) return true;
    return false;
  });
}

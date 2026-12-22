export const STAFF_ROLES = ["student", "teacher", "counselor", "admin"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(value: string): value is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(value);
}

/** An admin cannot change their own role, and the last admin cannot be demoted. */
export function roleChangeError(input: {
  actorId: string;
  targetId: string;
  currentRole: StaffRole;
  nextRole: StaffRole;
  adminCount: number;
}): string | null {
  if (input.actorId === input.targetId) return "You cannot change your own role.";
  if (input.currentRole === "admin" && input.nextRole !== "admin" && input.adminCount <= 1) {
    return "Keep at least one admin.";
  }
  return null;
}

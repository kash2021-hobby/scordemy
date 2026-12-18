export type Role = "student" | "teacher" | "counselor" | "admin";
export type Plan = "free" | "paid";

export type AuthUser = {
  id: string;
  phone: string;
  name: string | null;
  district: string | null;
  role: Role;
  plan: Plan;
  lang: string;
};

/** Ids created by prisma/seed.ts. The web and mobile shells copy this list. */
export const sampleIds = {
  adminPhone: "+919000000001",
  teacherPhone: "+919000000002",
  counselorPhone: "+919000000003",
  paidStudentPhone: "+919000000004",
  freeStudentPhone: "+919000000005",
  batchId: "01900000-0000-7000-8000-000000000010",
  courseId: "01900000-0000-7000-8000-000000000011",
  videoId: "01900000-0000-7000-8000-000000000012",
} as const;

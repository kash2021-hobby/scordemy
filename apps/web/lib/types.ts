export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
  };
};

export type SendOtpResponse = {
  sent: true;
  resendAfterSeconds: number;
};

export type VerifyOtpResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    phone: string;
    name: string | null;
    district: string | null;
    role: string;
    plan: string;
    lang: string;
  };
};

export type CourseAccessResponse = {
  id: string;
  name: string;
  nameAs: string | null;
  batchId: string;
  videos: Array<{
    id: string;
    n: number;
    title: string;
    youtubeId?: string;
    durationS: number;
  }>;
};

/** Must match apps/api/src/types.ts sampleIds. */
export const sampleIds = {
  courseId: "01900000-0000-7000-8000-000000000011",
  notesFileId: "01900000-0000-7000-8000-000000000031",
  gkFileId: "01900000-0000-7000-8000-000000000032",
  teacherId: "01900000-0000-7000-8000-000000000002",
} as const;

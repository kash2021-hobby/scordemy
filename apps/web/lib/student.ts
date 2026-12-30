export type Me = {
  id: string;
  phone: string;
  name: string | null;
  role: string;
  plan: string;
  lang: string;
};

export type Timeline = {
  course: {
    id: string;
    name: string;
    nameAs?: string | null;
    batchName: string;
    teacherName: string;
    videoCount: number;
    completionPct: number;
  };
  courses: Array<{ id: string; name: string; nameAs?: string | null }>;
  items: Array<{
    id: string;
    refId?: string;
    type: "video" | "pdf" | "session" | "mock";
    title: string;
    meta: string;
    videoN?: number;
    locked?: boolean;
    lockReason?: string | null;
    progressPct?: number;
    done?: boolean;
    fileId?: string;
    durationS?: number;
    chapterCount?: number;
    questionCount?: number;
    minutes?: number;
    opensAt?: string | null;
    startsAt?: string | null;
  }>;
};

/** GET /me/courses: every course the student can open, and which one to open first. */
export type MyCourses = {
  defaultCourseId: string | null;
  courses: Array<{ id: string; name: string; nameAs: string | null; batchId: string; batchName: string }>;
};

export type HomeCard = {
  id: string;
  title: string;
  titleAs: string | null;
  sub: string | null;
  kicker: string | null;
  badge: string | null;
  meta: string | null;
  theme: "blue" | "sky" | "mint" | "teal" | "indigo" | "green";
  link: string | null;
};

/** GET /me/home: the promo carousel and the trending row. */
export type HomeContent = { promos: HomeCard[]; trending: HomeCard[] };

export type Billing = {
  batchName: string | null;
  next: { id: string; amount: number; dueDate: string; status: string } | null;
  instalments?: Array<{ id: string; amount: number; dueDate: string; status: string }>;
  paid?: number;
  totalFee?: number;
};

export type GkChapter = {
  id: string;
  date: string;
  title: string;
  pdfId: string | null;
  pages: number;
  /** S08 · read state — how far this student has read, in pages. */
  tags?: string[];
  maxPage?: number;
  read?: boolean;
};

/** A month label for the GK book's Month → Day grouping (Handbook 5.4). */
export function gkMonth(day: string) {
  return new Date(`${day}T00:00:00+05:30`).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    month: "long",
    year: "numeric",
  });
}

export function dueLabel(day: string) {
  return new Date(`${day}T00:00:00+05:30`).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  });
}

export function greetingNow() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function firstName(name: string | null) {
  return name?.trim().split(/\s+/)[0] || "Student";
}

export function initial(name: string | null) {
  return (firstName(name)[0] ?? "S").toUpperCase();
}

/** S06 · mocks — list row (server-presented), matching apps/api MockService.present(). */
export type MockListItem = {
  id: string;
  title: string;
  general: boolean;
  minutes: number;
  negMark: number;
  questionCount: number;
  opensAt: string | null;
  closesAt: string;
  phase: "not-open" | "open" | "closed";
  remainingSeconds: number;
  unlockGate: boolean;
  attemptStatus: "none" | "started" | "submitted";
};

export type MockQuestion = {
  id: string;
  text: string;
  options: string[];
  difficulty: string | null;
};

/** S06 · the start response — questions without answer keys, a server-authoritative clock. */
export type MockStart = {
  mock: { id: string; title: string; general: boolean; minutes: number; negMark: number };
  attemptId: string;
  questions: MockQuestion[];
  answers: Record<string, number | null>;
  closesAt: string;
  serverNow: string;
  remainingSeconds: number;
  submitted: boolean;
};

export type MockReview = {
  questionId: string;
  text: string;
  chosen: number | null;
  correctText: string;
  explanation: string | null;
};

export type MockResult = {
  attempt: {
    id: string;
    submittedAt: string | null;
    correct: number;
    wrong: number;
    score: number;
    rank: number;
    percentile: number;
    accuracy: number | null;
    attemptsCount: number;
    negMark: number;
    mockTitle?: string;
    questionCount?: number;
    skipped?: number;
    weakChapters?: string[];
    review?: MockReview[];
  };
};

export function gkDay(day: string) {
  const date = new Date(`${day}T00:00:00+05:30`);
  return {
    d: date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric" }),
    m: date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", month: "short" }).toUpperCase(),
  };
}

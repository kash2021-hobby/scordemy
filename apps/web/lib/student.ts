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
    batchName: string;
    teacherName: string;
    videoCount: number;
    completionPct: number;
  };
  courses: Array<{ id: string; name: string }>;
  items: Array<{
    id: string;
    type: "video" | "pdf" | "session" | "mock";
    title: string;
    meta: string;
    videoN?: number;
    locked?: boolean;
    lockReason?: string | null;
    progressPct?: number;
    done?: boolean;
    fileId?: string;
  }>;
};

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
};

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

export function gkDay(day: string) {
  const date = new Date(`${day}T00:00:00+05:30`);
  return {
    d: date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric" }),
    m: date.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", month: "short" }).toUpperCase(),
  };
}

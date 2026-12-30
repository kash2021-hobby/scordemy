"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, peekApi } from "../../../lib/api";

type Course = { id: string; name: string; batchId: string };
type Catalog = { courses: Course[]; batches: Array<{ id: string; name: string }> };
type Teacher = { id: string; name: string | null; phone: string };
type EventRow = {
  id: string;
  courseId: string;
  teacherId: string;
  type: "class" | "session";
  title: string;
  startsAt: string;
  topics: string[];
  courseName: string;
  teacherName: string | null;
};

function startOfWeek(at: Date) {
  const local = new Date(at.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const day = local.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  local.setDate(local.getDate() + diff);
  local.setHours(0, 0, 0, 0);
  return local;
}

function addDays(at: Date, days: number) {
  const next = new Date(at);
  next.setDate(next.getDate() + days);
  return next;
}

function isoDay(at: Date) {
  return at.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function weekLabel(start: Date) {
  const end = addDays(start, 6);
  const fmt = (at: Date) =>
    at.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
  return `Week of ${fmt(start)} – ${fmt(end)}`;
}

export default function SchedulePage() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [events, setEvents] = useState<EventRow[]>([]);
  const [allEvents, setAllEvents] = useState<EventRow[]>(() => peekApi<EventRow[]>("/admin/schedule") ?? []);
  const [catalog, setCatalog] = useState<Catalog>(
    () => peekApi<Catalog>("/admin/catalog") ?? { courses: [], batches: [] },
  );
  const [teachers, setTeachers] = useState<Teacher[]>(
    () => peekApi<{ data: Teacher[] }>("/admin/staff?role=teacher&pageSize=50")?.data ?? [],
  );
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<"class" | "session">("class");
  const [courseId, setCourseId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [title, setTitle] = useState("Video 5 · Human Body Systems");
  const [startsAt, setStartsAt] = useState("2026-12-21T17:00");
  const [topics, setTopics] = useState("Digestive system, Circulatory system");
  const [error, setError] = useState<string | null>(null);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  async function load() {
    const from = new Date(`${isoDay(weekStart)}T00:00:00+05:30`).toISOString();
    const to = new Date(`${isoDay(addDays(weekStart, 7))}T00:00:00+05:30`).toISOString();
    const [rows, every, nextCatalog, staff] = await Promise.all([
      api<EventRow[]>(`/admin/schedule?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
      api<EventRow[]>("/admin/schedule"),
      api<Catalog>("/admin/catalog"),
      api<{ data: Teacher[] }>("/admin/staff?role=teacher&pageSize=50"),
    ]);
    setEvents(rows);
    setAllEvents(every);
    setCatalog(nextCatalog);
    setTeachers(staff.data);
    if (!teacherId && staff.data[0]) setTeacherId(staff.data[0].id);
    if (!courseId && nextCatalog.courses[0]) setCourseId(nextCatalog.courses[0].id);
  }

  useEffect(() => {
    load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the schedule"));
  }, [weekStart]);

  const clash = allEvents.some((event) => {
    if (event.teacherId !== teacherId) return false;
    return Math.abs(new Date(event.startsAt).getTime() - new Date(startsAt).getTime()) < 90 * 60 * 1000;
  });

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await api("/admin/schedule", {
        method: "POST",
        body: JSON.stringify({
          courseId,
          teacherId,
          type,
          title,
          startsAt: new Date(startsAt).toISOString(),
          topics: topics.split(",").map((topic) => topic.trim()).filter(Boolean),
        }),
      });
      setOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the event");
    }
  }

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Scheduler</h4>
          <div className="sub">{weekLabel(weekStart)} · same teacher cannot have two events within 90 min</div>
        </div>
        <span style={{ flex: 1 }} />
        <button className="export-btn" type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}>
          Previous
        </button>
        <button className="export-btn" type="button" onClick={() => setWeekStart(startOfWeek(new Date()))}>
          This week
        </button>
        <button className="export-btn" type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>
          Next
        </button>
        <button className="grant-btn" type="button" onClick={() => setOpen(true)}>
          Schedule class / session
        </button>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 12 }}>{error}</p> : null}
      <div className="panel" style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", overflow: "hidden" }}>
        {days.map((day, index) => {
          const key = isoDay(day);
          const dayEvents = events.filter((event) => isoDay(new Date(event.startsAt)) === key);
          const today = isoDay(new Date()) === key;
          return (
            <div
              key={key}
              style={{
                borderLeft: index ? "1px solid #ebf3f9" : 0,
                minHeight: 280,
                padding: 10,
                background: today ? "#f1f7fe" : "#fff",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800, color: "#8c99a9", letterSpacing: ".08em" }}>
                {day.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "short" }).toUpperCase()}
              </div>
              <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 8 }}>
                {day.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric" })}
              </div>
              {dayEvents.map((event) => (
                <div
                  key={event.id}
                  style={{
                    borderRadius: 8,
                    padding: 7,
                    marginBottom: 6,
                    background: event.type === "session" ? "#fff4de" : "#e3eefd",
                    borderLeft: `3px solid ${event.type === "session" ? "#c2410c" : "#1b60d8"}`,
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, fontFamily: "var(--mono), ui-monospace, monospace" }}>
                    {timeLabel(event.startsAt)}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.3, margin: "2px 0" }}>{event.title}</div>
                  <div style={{ fontSize: 12, color: "#5b6b7e" }}>{event.teacherName ?? "Teacher"}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {open ? (
        <div className="panel">
          <h5>Schedule</h5>
          <form onSubmit={save}>
            <div className="fieldrow">
              <span>Type</span>
              <span style={{ display: "flex", gap: 6 }}>
                <button className={type === "class" ? "grant-btn" : "export-btn"} type="button" onClick={() => setType("class")}>
                  Class
                </button>
                <button
                  className={type === "session" ? "grant-btn" : "export-btn"}
                  type="button"
                  onClick={() => setType("session")}
                >
                  Doubt session
                </button>
              </span>
            </div>
            <div className="fieldrow">
              <span>Course</span>
              <select className="field" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
                {catalog.courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} · {catalog.batches.find((batch) => batch.id === course.batchId)?.name ?? "Batch"}
                  </option>
                ))}
              </select>
            </div>
            <div className="fieldrow">
              <span>Teacher</span>
              <select className="field" value={teacherId} onChange={(event) => setTeacherId(event.target.value)}>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name ?? teacher.phone}
                  </option>
                ))}
              </select>
            </div>
            <div className="fieldrow">
              <span>Title</span>
              <input className="field" value={title} onChange={(event) => setTitle(event.target.value)} />
            </div>
            <div className="fieldrow">
              <span>Date & time</span>
              <input
                className="field"
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
              />
            </div>
            <div className="fieldrow">
              <span>Syllabus topics</span>
              <input className="field" value={topics} onChange={(event) => setTopics(event.target.value)} />
            </div>
            <div className="fieldrow">
              <span style={{ color: clash ? "#ce3f45" : undefined }}>
                {clash ? "This teacher already has an event within 90 min." : "Push to the teacher waits until notifications are built."}
              </span>
              <span style={{ display: "flex", gap: 6 }}>
                <button className="export-btn" type="button" onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button className="grant-btn" type="submit" disabled={clash || !teacherId || !courseId}>
                  Save
                </button>
              </span>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}

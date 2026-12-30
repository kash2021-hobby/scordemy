"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Icon } from "../../../components/icons";
import { api, peekApi } from "../../../lib/api";

type Language = "bilingual" | "assamese" | "english";

type Course = {
  id: string;
  batchId: string;
  name: string;
  nameAs: string | null;
  teacherId: string;
  teacherName: string;
  color: string;
  videoCount: number;
  itemCount: number;
};

type Batch = {
  id: string;
  name: string;
  exam: string;
  price: number;
  mrp: number;
  language: Language;
  courses: Course[];
};

type Teacher = { id: string; name: string | null; phone: string };

/** One form is open at a time. `course` or `batch` is set when editing. */
type Editing = { kind: "batch"; batch?: Batch } | { kind: "course"; batchId: string; course?: Course } | null;

const LANGUAGE: Record<Language, string> = {
  bilingual: "Assamese + English",
  assamese: "Assamese",
  english: "English",
};

const COLORS: Array<[string, string]> = [
  ["#1B60D8", "Blue"],
  ["#15924A", "Green"],
  ["#5B54C8", "Violet"],
  ["#C2410C", "Orange"],
  ["#0E7490", "Teal"],
  ["#CE3F45", "Red"],
];

const TEACHERS = "/admin/staff?role=teacher&pageSize=50";

function rupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function CoursesPage() {
  const [batches, setBatches] = useState<Batch[] | null>(() => peekApi<Batch[]>("/admin/batches"));
  const [teachers, setTeachers] = useState<Teacher[]>(() => peekApi<{ data: Teacher[] }>(TEACHERS)?.data ?? []);
  const [editing, setEditing] = useState<Editing>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const [nextBatches, staff] = await Promise.all([
      api<Batch[]>("/admin/batches"),
      api<{ data: Teacher[] }>(TEACHERS),
    ]);
    setBatches(nextBatches);
    setTeachers(staff.data);
    setError(null);
  }

  function reload() {
    return load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the courses"));
  }

  useEffect(() => {
    void reload();
  }, []);

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Courses</h4>
          <div className="sub">Create a batch, add its courses, then build each timeline</div>
        </div>
        <span style={{ flex: 1 }} />
        <button className="export-btn" type="button" onClick={() => setEditing({ kind: "batch" })}>
          New batch
        </button>
        <button
          className="grant-btn"
          type="button"
          disabled={!batches?.length}
          onClick={() => setEditing({ kind: "course", batchId: batches?.[0]?.id ?? "" })}
        >
          <Icon name="plus" size={9} color="#fff" /> New course
        </button>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 13 }}>{error}</p> : null}

      {editing?.kind === "batch" ? (
        <BatchForm
          key={editing.batch?.id ?? "new"}
          batch={editing.batch}
          onCancel={() => setEditing(null)}
          onSaved={async (id) => {
            await reload();
            // A new batch is empty, so the next step is its first course.
            setEditing(editing.batch ? null : { kind: "course", batchId: id });
          }}
        />
      ) : null}
      {editing?.kind === "course" ? (
        <CourseForm
          key={editing.course?.id ?? `new-${editing.batchId}`}
          batches={batches ?? []}
          teachers={teachers}
          batchId={editing.batchId}
          course={editing.course}
          onCancel={() => setEditing(null)}
          onSaved={async () => {
            await reload();
            setEditing(null);
          }}
        />
      ) : null}

      {batches?.length === 0 ? (
        <div className="panel">
          <p>No batches yet. Create a batch first, then add its courses.</p>
        </div>
      ) : null}
      {(batches ?? []).map((batch) => (
        <div className="panel" key={batch.id}>
          <h5>
            <span style={{ letterSpacing: 0, textTransform: "none", fontSize: 15, color: "#0d1b2a" }}>{batch.name}</span>
            <span style={{ display: "flex", gap: 8, alignItems: "center", letterSpacing: 0, textTransform: "none" }}>
              <span className="tinychip b">{batch.exam}</span>
              <span className="tinychip o">{LANGUAGE[batch.language] ?? batch.language}</span>
              <span style={{ fontSize: 13.5, fontWeight: 800, color: "#0d1b2a" }}>{rupees(batch.price)}</span>
              {batch.mrp > batch.price ? (
                <s style={{ fontSize: 12.5, fontWeight: 600, color: "#8c99a9" }}>{rupees(batch.mrp)}</s>
              ) : null}
              <button className="export-btn" type="button" onClick={() => setEditing({ kind: "batch", batch })}>
                Edit batch
              </button>
            </span>
          </h5>
          {batch.courses.length ? (
            <table className="pt">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Teacher</th>
                  <th>Videos</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {batch.courses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <span
                        style={{
                          display: "inline-block",
                          width: 10,
                          height: 10,
                          borderRadius: 3,
                          marginRight: 9,
                          background: course.color,
                        }}
                      />
                      <b>{course.name}</b>
                      {course.nameAs ? <span style={{ color: "#5b6b7e" }}> · {course.nameAs}</span> : null}
                    </td>
                    <td>{course.teacherName}</td>
                    <td>{course.videoCount}</td>
                    <td>
                      <span style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <button
                          className="export-btn"
                          type="button"
                          onClick={() => setEditing({ kind: "course", batchId: batch.id, course })}
                        >
                          Edit
                        </button>
                        <Link className="grant-btn" href={`/admin/timeline?courseId=${course.id}`}>
                          {course.itemCount ? "Timeline" : "Build timeline"}
                        </Link>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="fieldrow">
              <span>No courses in this batch yet.</span>
              <button
                className="grant-btn"
                type="button"
                onClick={() => setEditing({ kind: "course", batchId: batch.id })}
              >
                Add a course
              </button>
            </div>
          )}
        </div>
      ))}
    </>
  );
}

function BatchForm({
  batch,
  onCancel,
  onSaved,
}: {
  batch?: Batch;
  onCancel: () => void;
  onSaved: (id: string) => Promise<void>;
}) {
  const [name, setName] = useState(batch?.name ?? "");
  const [exam, setExam] = useState(batch?.exam ?? "");
  const [price, setPrice] = useState(batch ? String(batch.price) : "");
  const [mrp, setMrp] = useState(batch ? String(batch.mrp) : "");
  const [language, setLanguage] = useState<Language>(batch?.language ?? "bilingual");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const saved = await api<{ id: string }>(batch ? `/admin/batches/${batch.id}` : "/admin/batches", {
        method: batch ? "PATCH" : "POST",
        body: JSON.stringify({ name, exam, price: Number(price), mrp: Number(mrp || price), language }),
      });
      await onSaved(saved.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the batch");
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h5>{batch ? "Edit batch" : "New batch"}</h5>
      <form onSubmit={save}>
        <label className="fieldrow">
          <span>Batch name</span>
          <input
            className="field"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="ADRE 3.0 · Batch III"
            maxLength={120}
            required
            autoFocus
          />
        </label>
        <label className="fieldrow">
          <span>Exam</span>
          <input
            className="field"
            value={exam}
            onChange={(event) => setExam(event.target.value)}
            placeholder="ADRE"
            maxLength={60}
            required
          />
        </label>
        <label className="fieldrow">
          <span>Price (₹)</span>
          <input
            className="field"
            type="number"
            min={1}
            step={1}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="4999"
            required
          />
        </label>
        <label className="fieldrow">
          <span>MRP (₹)</span>
          <input
            className="field"
            type="number"
            min={1}
            step={1}
            value={mrp}
            onChange={(event) => setMrp(event.target.value)}
            placeholder="Same as price"
          />
        </label>
        <label className="fieldrow">
          <span>Language</span>
          <select className="field" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
            {(Object.keys(LANGUAGE) as Language[]).map((key) => (
              <option key={key} value={key}>
                {LANGUAGE[key]}
              </option>
            ))}
          </select>
        </label>
        <div className="fieldrow">
          <span style={{ color: error ? "#ce3f45" : undefined }}>
            {error ?? (batch ? "A new price applies to new students only." : "Next, you add the first course.")}
          </span>
          <span style={{ display: "flex", gap: 6 }}>
            <button className="export-btn" type="button" onClick={onCancel}>
              Cancel
            </button>
            <button className="grant-btn" type="submit" disabled={busy}>
              {busy ? "Saving…" : batch ? "Save batch" : "Create batch"}
            </button>
          </span>
        </div>
      </form>
    </div>
  );
}

function CourseForm({
  batches,
  teachers,
  batchId: initialBatchId,
  course,
  onCancel,
  onSaved,
}: {
  batches: Batch[];
  teachers: Teacher[];
  batchId: string;
  course?: Course;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}) {
  const [batchId, setBatchId] = useState(initialBatchId);
  const [name, setName] = useState(course?.name ?? "");
  const [nameAs, setNameAs] = useState(course?.nameAs ?? "");
  const [teacherId, setTeacherId] = useState(course?.teacherId ?? "");
  const [color, setColor] = useState(course?.color ?? COLORS[0][0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep a colour that was set outside this form selectable.
  const colors = COLORS.some(([hex]) => hex.toLowerCase() === color.toLowerCase())
    ? COLORS
    : [...COLORS, [color, "Current"] as [string, string]];

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const fields = { name, nameAs: nameAs.trim() || null, teacherId, color };
      await api(course ? `/admin/courses/${course.id}` : "/admin/courses", {
        method: course ? "PATCH" : "POST",
        body: JSON.stringify(course ? fields : { ...fields, batchId }),
      });
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the course");
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h5>{course ? "Edit course" : "New course"}</h5>
      <form onSubmit={save}>
        <label className="fieldrow">
          <span>Batch</span>
          <select
            className="field"
            value={batchId}
            disabled={Boolean(course)}
            onChange={(event) => setBatchId(event.target.value)}
          >
            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.name}
              </option>
            ))}
          </select>
        </label>
        <label className="fieldrow">
          <span>Course name</span>
          <input
            className="field"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="General Science"
            maxLength={120}
            required
            autoFocus
          />
        </label>
        <label className="fieldrow">
          <span>Name in Assamese</span>
          <input
            className="field"
            value={nameAs}
            onChange={(event) => setNameAs(event.target.value)}
            placeholder="Optional"
            maxLength={120}
          />
        </label>
        <label className="fieldrow">
          <span>Teacher</span>
          <select className="field" value={teacherId} onChange={(event) => setTeacherId(event.target.value)} required>
            <option value="">Choose a teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name ?? teacher.phone}
              </option>
            ))}
          </select>
        </label>
        <div className="fieldrow">
          <span>Colour</span>
          <span style={{ display: "flex", gap: 8 }}>
            {colors.map(([hex, label]) => {
              const on = hex.toLowerCase() === color.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label={label}
                  aria-pressed={on}
                  onClick={() => setColor(hex)}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: "2px solid #fff",
                    outline: on ? `2px solid ${hex}` : "none",
                    background: hex,
                    cursor: "pointer",
                  }}
                />
              );
            })}
          </span>
        </div>
        <div className="fieldrow">
          <span style={{ color: error ? "#ce3f45" : undefined }}>
            {error ??
              (teachers.length ? (
                "Students see the course once they have access to its batch."
              ) : (
                <>
                  No teachers yet. <Link href="/admin/staff">Add one in Staff</Link> first.
                </>
              ))}
          </span>
          <span style={{ display: "flex", gap: 6 }}>
            <button className="export-btn" type="button" onClick={onCancel}>
              Cancel
            </button>
            <button className="grant-btn" type="submit" disabled={busy || !teachers.length}>
              {busy ? "Saving…" : course ? "Save course" : "Create course"}
            </button>
          </span>
        </div>
      </form>
    </div>
  );
}

"use client";

import { Icon, type IconName } from "../../../components/icons";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, apiUpload, peekApi } from "../../../lib/api";

type Catalog = {
  courses: Array<{ id: string; name: string; batchId: string }>;
  batches: Array<{ id: string; name: string }>;
};

type Item = {
  id: string;
  type: "video" | "pdf" | "session" | "mock";
  title: string;
  label: string;
  meta: string;
  status: "Live" | "Scheduled" | "Draft";
  visible: boolean;
  releaseAt: string | null;
  freePreview: boolean;
  notifyStudents: boolean;
  unlockGate: boolean;
  passMark: number | null;
};

type Timeline = {
  course: {
    id: string;
    name: string;
    batchName: string;
    published: boolean;
    videoCount: number;
    pdfCount: number;
    mockCount: number;
  };
  items: Item[];
};

const CHIP: Record<Item["status"], string> = { Live: "b", Scheduled: "v", Draft: "o" };
const TYPE_BG: Record<Item["type"], string> = {
  video: "#e3eefd",
  pdf: "#e3f3f7",
  mock: "#eae9fa",
  session: "#fff4de",
};
const TYPE_FG: Record<Item["type"], string> = {
  video: "#1b60d8",
  pdf: "#0e7490",
  mock: "#5b54c8",
  session: "#7a4a00",
};
const TYPE_ICON: Record<Item["type"], IconName> = { video: "play", pdf: "file", mock: "clip", session: "live" };

function localValue(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function releaseLabel(iso: string | null) {
  if (!iso) return "Now";
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function TimelinePage() {
  const cachedCatalog = peekApi<Catalog>("/admin/catalog");
  const cachedCourseId = cachedCatalog?.courses[0]?.id ?? "";
  const [catalog, setCatalog] = useState<Catalog>(cachedCatalog ?? { courses: [], batches: [] });
  const [courseId, setCourseId] = useState(cachedCourseId);
  const [timeline, setTimeline] = useState<Timeline | null>(() =>
    cachedCourseId ? peekApi<Timeline>(`/admin/courses/${cachedCourseId}/timeline`) : null,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const selected = useMemo(
    () => timeline?.items.find((item) => item.id === selectedId) ?? timeline?.items[0] ?? null,
    [timeline, selectedId],
  );

  async function load(nextCourseId = courseId) {
    if (!nextCourseId) return;
    const next = await api<Timeline>(`/admin/courses/${nextCourseId}/timeline`);
    setTimeline(next);
    setSelectedId((current) => current && next.items.some((item) => item.id === current) ? current : next.items[0]?.id ?? null);
  }

  useEffect(() => {
    api<Catalog>("/admin/catalog")
      .then((next) => {
        setCatalog(next);
        // The Courses screen links here with the course to open.
        const wanted = new URLSearchParams(window.location.search).get("courseId");
        const first = next.courses.find((course) => course.id === wanted)?.id ?? next.courses[0]?.id ?? "";
        setCourseId(first);
        return load(first);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the timeline"));
  }, []);

  async function patch(body: Record<string, unknown>) {
    if (!selected) return;
    setError(null);
    try {
      const next = await api<Timeline>(`/admin/timeline/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      setTimeline(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    }
  }

  async function reorder(fromId: string, toId: string) {
    if (!timeline || fromId === toId) return;
    const ids = timeline.items.map((item) => item.id);
    const from = ids.indexOf(fromId);
    const to = ids.indexOf(toId);
    if (from < 0 || to < 0) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    const next = await api<Timeline>(`/admin/courses/${timeline.course.id}/timeline`, {
      method: "PUT",
      body: JSON.stringify({ itemIds: ids }),
    });
    setTimeline(next);
  }

  const gateMock = selected?.type === "mock" ? selected : timeline?.items.find((item) => item.type === "mock") ?? null;

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>{timeline ? `${timeline.course.name} · Timeline` : "Timeline"}</h4>
          <div className="sub">
            {timeline
              ? `${timeline.course.batchName} · ${timeline.course.videoCount} videos · ${timeline.course.pdfCount} PDFs · ${timeline.course.mockCount} mocks`
              : "Course timeline builder"}
          </div>
        </div>
        <span style={{ flex: 1 }} />
        {catalog.courses.length > 1 ? (
          <select
            className="field"
            value={courseId}
            onChange={(event) => {
              const next = event.target.value;
              setCourseId(next);
              void load(next);
            }}
          >
            {catalog.courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name} · {catalog.batches.find((batch) => batch.id === course.batchId)?.name ?? "Batch"}
              </option>
            ))}
          </select>
        ) : null}
        <span className={`tinychip ${timeline?.course.published ? "b" : "o"}`}>
          {timeline?.course.published ? "Published" : "Draft"}
        </span>
        <button className="grant-btn" type="button" onClick={() => setAdding((open) => !open)}>
          <Icon name="plus" size={9} color="#fff" /> Add item
        </button>
      </div>
      {error ? <div className="sub">{error}</div> : null}
      {adding && timeline ? (
        <AddItem
          courseId={timeline.course.id}
          onAdded={(next) => {
            setTimeline(next);
            setAdding(false);
          }}
          onError={setError}
        />
      ) : null}
      <div className="builder-cols">
        <div className="panel">
          <h5>
            Order students see
            <span style={{ fontWeight: 700, color: "#8c99a9", letterSpacing: 0, textTransform: "none", fontSize: 12 }}>
              drag to reorder
            </span>
          </h5>
          <div style={{ padding: "5px 8px 8px" }}>
            {(timeline?.items ?? []).map((item) => (
              <div
                key={item.id}
                className={`tl-row${selected?.id === item.id ? " on" : ""}`}
                draggable
                onDragStart={() => setDragId(item.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (dragId) void reorder(dragId, item.id);
                  setDragId(null);
                }}
                onClick={() => setSelectedId(item.id)}
              >
                <Icon name="drag" size={14} color="#8c99a9" />
                <span className="tl-ico" style={{ background: TYPE_BG[item.type], color: TYPE_FG[item.type] }}>
                  <Icon name={TYPE_ICON[item.type]} size={14} color={TYPE_FG[item.type]} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0d1b2a" }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: "#8c99a9" }}>
                    {item.meta}
                    {item.releaseAt ? ` · ${releaseLabel(item.releaseAt)}` : ""}
                  </div>
                </div>
                <span className={`tinychip ${CHIP[item.status]}`}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          <div className="panel">
            <h5>Unlock gate</h5>
            <div className="fieldrow">
              <span>Mock must be submitted</span>
              <button
                type="button"
                className={`toggle${gateMock?.unlockGate ? "" : " off"}`}
                aria-pressed={gateMock?.unlockGate ?? false}
                onClick={() => {
                  if (!gateMock) return;
                  setSelectedId(gateMock.id);
                  void api<Timeline>(`/admin/timeline/${gateMock.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ unlockGate: !gateMock.unlockGate }),
                  }).then(setTimeline);
                }}
              />
            </div>
            <div className="fieldrow">
              <span>Pass mark</span>
              <input
                className="field"
                style={{ width: 88 }}
                placeholder="Submit"
                defaultValue={gateMock?.passMark == null ? "" : String(gateMock.passMark)}
                key={`${gateMock?.id ?? "none"}-${gateMock?.passMark ?? "submit"}`}
                onBlur={(event) => {
                  if (!gateMock) return;
                  const raw = event.target.value.trim();
                  void api<Timeline>(`/admin/timeline/${gateMock.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ passMark: raw === "" ? null : Number(raw) }),
                  }).then(setTimeline);
                }}
              />
            </div>
            <div className="fieldrow">
              <span>Next video locked until</span>
              <div className="field">{gateMock?.unlockGate ? "Mock sent" : "Always open"}</div>
            </div>
          </div>
          <div className="panel">
            <h5>Release</h5>
            <div className="fieldrow">
              <span>Visible from</span>
              <input
                className="field"
                type="datetime-local"
                value={localValue(selected?.releaseAt ?? null)}
                onChange={(event) => {
                  const value = event.target.value;
                  void patch({ releaseAt: value ? new Date(value).toISOString() : null });
                }}
              />
            </div>
            <div className="fieldrow">
              <span>Notify students</span>
              <button
                type="button"
                className={`toggle${selected?.notifyStudents ? "" : " off"}`}
                onClick={() => void patch({ notifyStudents: !selected?.notifyStudents })}
              />
            </div>
            <div className="fieldrow">
              <span>Free preview</span>
              <button
                type="button"
                className={`toggle${selected?.freePreview ? "" : " off"}`}
                onClick={() => void patch({ freePreview: !selected?.freePreview })}
              />
            </div>
          </div>
          <div className="panel" style={{ padding: "8px 10px", background: "#fffaf0", borderColor: "#f7e0b4" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#7a4a00", letterSpacing: ".06em", textTransform: "uppercase" }}>
              Access rule
            </div>
            <div style={{ fontSize: 13, color: "#6b5124", lineHeight: 1.5, marginTop: 3 }}>
              Only students with a live grant see this. Grants end on a date <b>and time</b>.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function AddItem({
  courseId,
  onAdded,
  onError,
}: {
  courseId: string;
  onAdded: (timeline: Timeline) => void;
  onError: (message: string) => void;
}) {
  const [type, setType] = useState<Item["type"]>("video");
  const [title, setTitle] = useState("");
  const [youtube, setYoutube] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("48");
  const [chapters, setChapters] = useState("");
  const [minutes, setMinutes] = useState("30");
  const [when, setWhen] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      let fileId: string | undefined;
      if (type === "pdf") {
        if (!file) throw new Error("Choose a PDF.");
        const uploaded = await apiUpload<{ id: string }>("/admin/files", file);
        fileId = uploaded.id;
      }
      const next = await api<Timeline>(`/admin/courses/${courseId}/timeline`, {
        method: "POST",
        body: JSON.stringify({
          type,
          title,
          youtube: type === "video" ? youtube : undefined,
          durationMinutes: type === "video" ? Number(durationMinutes) : undefined,
          chapters: type === "video" ? chapters : undefined,
          fileId,
          minutes: type === "mock" ? Number(minutes) : undefined,
          opensAt: type === "mock" && when ? new Date(when).toISOString() : undefined,
          startsAt: type === "session" && when ? new Date(when).toISOString() : undefined,
        }),
      });
      onAdded(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not add the item");
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h5>Add item</h5>
      <div className="fieldrow">
        <span>Type</span>
        <select className="field" value={type} onChange={(event) => setType(event.target.value as Item["type"])}>
          <option value="video">Video</option>
          <option value="pdf">PDF</option>
          <option value="mock">Mock</option>
          <option value="session">Session</option>
        </select>
      </div>
      <div className="fieldrow">
        <span>Title</span>
        <input className="field" value={title} onChange={(event) => setTitle(event.target.value)} required />
      </div>
      {type === "video" ? (
        <>
          <div className="fieldrow">
            <span>YouTube URL or id</span>
            <input className="field" value={youtube} onChange={(event) => setYoutube(event.target.value)} required />
          </div>
          <div className="fieldrow">
            <span>Duration (min)</span>
            <input className="field" value={durationMinutes} onChange={(event) => setDurationMinutes(event.target.value)} />
          </div>
          <div className="fieldrow">
            <span>Chapters</span>
            <textarea
              className="field"
              style={{ height: 54, padding: 6, width: 220 }}
              value={chapters}
              onChange={(event) => setChapters(event.target.value)}
              placeholder={"0:00 Laws of Motion\n7:35 Friction"}
            />
          </div>
        </>
      ) : null}
      {type === "pdf" ? (
        <div className="fieldrow">
          <span>PDF</span>
          <input type="file" accept="application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        </div>
      ) : null}
      {type === "mock" ? (
        <div className="fieldrow">
          <span>Minutes</span>
          <input className="field" value={minutes} onChange={(event) => setMinutes(event.target.value)} />
        </div>
      ) : null}
      {type === "mock" || type === "session" ? (
        <div className="fieldrow">
          <span>{type === "mock" ? "Opens" : "Starts"}</span>
          <input className="field" type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} />
        </div>
      ) : null}
      <div className="fieldrow">
        <span>Videos stay on YouTube. PDFs are stored as files.</span>
        <button className="grant-btn" type="submit">
          Add
        </button>
      </div>
    </form>
  );
}

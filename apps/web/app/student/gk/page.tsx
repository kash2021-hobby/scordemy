"use client";

import { Icon } from "../../../components/icons";
import { api, peekApi } from "../../../lib/api";
import { type GkChapter, gkDay, gkMonth } from "../../../lib/student";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function StudentGkPage() {
  const router = useRouter();
  const [gk, setGk] = useState<GkChapter[]>(() => peekApi<GkChapter[]>("/gk") ?? []);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [marking, setMarking] = useState<string | null>(null);

  useEffect(() => {
    api<GkChapter[]>("/gk")
      .then(setGk)
      .catch(() => undefined);
  }, []);

  // S08 · filter + search client-side over the published list; Month → Day, newest first.
  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return gk.filter((chapter) => {
      if (tag && !chapter.tags?.includes(tag)) return false;
      if (needle) {
        const hay = `${chapter.title} ${(chapter.tags ?? []).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [gk, q, tag]);

  const allTags = useMemo(() => {
    const seen = new Set<string>();
    for (const chapter of gk) for (const t of chapter.tags ?? []) seen.add(t);
    return [...seen];
  }, [gk]);

  // Group by month, newest month first; days inside are already newest first.
  const pages = gk.reduce((sum, chapter) => sum + chapter.pages, 0);
  const readCount = gk.filter((chapter) => chapter.read).length;

  const byMonth = useMemo(() => {
    const groups = new Map<string, GkChapter[]>();
    for (const chapter of visible) {
      const label = gkMonth(chapter.date);
      const list = groups.get(label);
      if (list) list.push(chapter);
      else groups.set(label, [chapter]);
    }
    return [...groups.entries()];
  }, [visible]);

  async function markRead(chapter: GkChapter) {
    setMarking(chapter.id);
    try {
      await api(`/gk/${chapter.id}/pages`, { method: "POST", body: JSON.stringify({ page: chapter.pages }) });
      const fresh = await api<GkChapter[]>("/gk");
      setGk(fresh);
    } finally {
      setMarking(null);
    }
  }

  function openChapter(chapter: GkChapter) {
    if (!chapter.pdfId) return;
    const query = new URLSearchParams({
      fileId: chapter.pdfId,
      title: chapter.title,
      pages: String(chapter.pages),
      from: "gk",
    });
    router.push(`/student/notes?${query.toString()}`);
  }

  return (
    <>
      <h1 className="stu-h">GK & CA</h1>
      <div className="stu-gk-hero">
        <div className="stu-gk-book" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 18 }}>The Scordemy CA Book</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.82)", marginTop: 4 }}>
            {gk.length} {gk.length === 1 ? "chapter" : "chapters"} · {pages} pages · a new chapter every morning
          </div>
          <div className="bar" style={{ marginTop: 10, height: 4, background: "rgba(255,255,255,.22)" }}>
            <i style={{ width: `${gk.length ? Math.round((readCount / gk.length) * 100) : 0}%`, background: "#e9a020" }} />
          </div>
        </div>
      </div>
      <div className="stu-card" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search chapters and tags…"
            style={{
              flex: 1,
              height: 34,
              borderRadius: 10,
              border: "1.5px solid #d7e2ec",
              padding: "0 12px",
              fontSize: 13.5,
              fontWeight: 500,
            }}
          />
        </div>
        {allTags.length > 0 ? (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {allTags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(tag === t ? "" : t)}
                style={{
                  height: 24,
                  padding: "0 10px",
                  borderRadius: 999,
                  border: `1.5px solid ${tag === t ? "#1b60d8" : "#d7e2ec"}`,
                  background: tag === t ? "#e3eefd" : "#fff",
                  color: tag === t ? "#1b60d8" : "#5b6b7e",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {t}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {gk.length === 0 ? (
        <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
          No chapter is open for you yet.
        </div>
      ) : null}
      {gk.length > 0 && visible.length === 0 ? (
        <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
          Nothing matches your search.
        </div>
      ) : null}

      {byMonth.map(([month, chapters]) => (
        <div key={month} style={{ marginBottom: 16 }}>
          <div className="lbl" style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 800, marginBottom: 8, letterSpacing: ".04em" }}>
            {month}
          </div>
          {chapters.map((chapter) => {
            const stamp = gkDay(chapter.date);
            const isRead = Boolean(chapter.read);
            const pct = chapter.pages > 0 ? Math.min(100, Math.round(((chapter.maxPage ?? 0) / chapter.pages) * 100)) : 0;
            return (
              <div
                key={chapter.id}
                className="stu-card"
                style={{
                  padding: 14,
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  marginBottom: 10,
                  opacity: isRead ? 0.85 : 1,
                }}
              >
                <div style={{ width: 46, textAlign: "center", flex: "none" }}>
                  <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1, opacity: isRead ? 0.5 : 1 }}>{stamp.d}</div>
                  <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>{stamp.m}</div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                    {isRead ? <Icon name="check" size={13} color="#0f7f4b" stroke={3} /> : null}
                    <span style={{ textDecoration: isRead ? "line-through" : "none" }}>{chapter.title}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>
                    {chapter.pages} pages{chapter.tags?.length ? ` · ${chapter.tags.join(" · ")}` : ""}
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6 }}>
                    <div className="bar" style={{ flex: 1, height: 4 }}>
                      <i style={{ width: `${isRead ? 100 : pct}%`, background: isRead ? "#0f7f4b" : "#1b60d8" }} />
                    </div>
                    <span style={{ fontSize: 11, color: "#5b6b7e", fontWeight: 700 }}>
                      {isRead ? "Read" : `${pct}% read`}
                    </span>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "none" }}>
                  <button
                    type="button"
                    onClick={() => openChapter(chapter)}
                    style={{
                      height: 28,
                      padding: "0 12px",
                      border: 0,
                      borderRadius: 9,
                      background: "#1b60d8",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 12,
                    }}
                  >
                    {isRead ? "Review" : "Open"}
                  </button>
                  {!isRead ? (
                    <button
                      type="button"
                      onClick={() => void markRead(chapter)}
                      disabled={marking === chapter.id}
                      style={{
                        height: 24,
                        padding: "0 12px",
                        border: 0,
                        borderRadius: 9,
                        background: "#e3eefd",
                        color: "#1b60d8",
                        fontWeight: 800,
                        fontSize: 11.5,
                      }}
                    >
                      Mark as read
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
}

"use client";

import { api, peekApi } from "../../../lib/api";
import { type GkChapter, gkDay } from "../../../lib/student";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function StudentGkPage() {
  const router = useRouter();
  const [gk, setGk] = useState<GkChapter[]>(() => peekApi<GkChapter[]>("/gk") ?? []);

  useEffect(() => {
    api<GkChapter[]>("/gk")
      .then(setGk)
      .catch(() => undefined);
  }, []);

  return (
    <>
      <h1 className="stu-h">GK & CA</h1>
      {gk.length === 0 ? (
        <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
          No chapter is open for you yet.
        </div>
      ) : null}
      {gk.map((chapter) => {
        const stamp = gkDay(chapter.date);
        return (
          <button
            key={chapter.id}
            type="button"
            className="stu-card"
            onClick={() => {
              if (!chapter.pdfId) return;
              const query = new URLSearchParams({
                fileId: chapter.pdfId,
                title: chapter.title,
                pages: String(chapter.pages),
              });
              router.push(`/student/notes?${query.toString()}`);
            }}
            style={{
              width: "100%",
              padding: 14,
              display: "flex",
              gap: 12,
              alignItems: "center",
              marginBottom: 10,
              textAlign: "left",
              border: 0,
            }}
          >
            <div style={{ width: 46, textAlign: "center", flex: "none" }}>
              <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{stamp.d}</div>
              <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>{stamp.m}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{chapter.title}</div>
              <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>
                {chapter.pages} pages · opens with your number on each page
              </div>
            </div>
          </button>
        );
      })}
    </>
  );
}

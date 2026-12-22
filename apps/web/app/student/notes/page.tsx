"use client";

import { Icon } from "../../../components/icons";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { api } from "../../../lib/api";

type Me = { phone: string; role: string };

function stampDate(at: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(at);
}

function NotesReader() {
  const router = useRouter();
  const params = useSearchParams();
  const fileId = params.get("fileId") ?? "";
  const title = params.get("title") ?? "Notes";
  const pages = Number(params.get("pages") ?? "0");
  const [phone, setPhone] = useState("");
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const label = useMemo(() => (phone ? `${phone} · ${stampDate(new Date())}` : ""), [phone]);

  useEffect(() => {
    api<Me>("/me")
      .then((user) => {
        if (user.role !== "student") router.replace("/");
        setPhone(user.phone);
      })
      .catch(() => router.replace("/"));
  }, [router]);

  useEffect(() => {
    if (!fileId) {
      setError("Notes file is missing.");
      return;
    }
    let objectUrl: string | null = null;
    let cancelled = false;
    api<{ url: string }>(`/files/${fileId}/url`, { method: "POST", body: JSON.stringify({}) })
      .then(async (signed) => {
        const response = await fetch(signed.url);
        if (!response.ok) throw new Error("This file link has expired.");
        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) setSrc(objectUrl);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not open notes");
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileId]);

  async function download() {
    if (!src) return;
    const link = document.createElement("a");
    link.href = src;
    link.download = `${title}.pdf`;
    link.click();
  }

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button type="button" onClick={() => router.back()} style={{ border: 0, background: "transparent", padding: 0 }}>
          <Icon name="chevL" size={18} stroke={2.4} />
        </button>
        <h1 className="stu-h" style={{ margin: 0, flex: 1 }}>
          {title}
        </h1>
        <button type="button" onClick={() => void download()} style={{ border: 0, background: "transparent", padding: 0 }}>
          <Icon name="down" size={18} />
        </button>
      </div>
      <div className="stu-card" style={{ padding: "20px 22px", minHeight: 560, position: "relative", overflow: "hidden" }}>
        {label ? (
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              transform: "rotate(-24deg)",
              pointerEvents: "none",
              opacity: 0.055,
              fontWeight: 800,
              fontSize: 18,
              lineHeight: 2.4,
              color: "#1b60d8",
              textAlign: "center",
              zIndex: 2,
            }}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i}>{label}</div>
            ))}
          </div>
        ) : null}
        <div className="rel" style={{ minHeight: 520, display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#0E7490",
              letterSpacing: ".1em",
              textTransform: "uppercase",
            }}
          >
            {pages ? `Page sheet · ${pages} pages` : "Watermarked notes"}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, margin: "6px 0 12px" }}>{title}</div>
          {error ? <p style={{ color: "#ce3f45", fontSize: 14 }}>{error}</p> : null}
          {src ? (
            <iframe
              title={title}
              src={src}
              style={{ flex: 1, width: "100%", border: 0, minHeight: 420, background: "#fff" }}
            />
          ) : !error ? (
            <p style={{ fontSize: 14, color: "#5b6b7e", marginTop: 12 }}>Opening notes…</p>
          ) : null}
          <div style={{ fontSize: 13, color: "#5b6b7e", textAlign: "center", marginTop: 12 }}>
            {pages ? `${pages} pages · ` : ""}Your number is printed on each page
          </div>
        </div>
      </div>
    </>
  );
}

export default function StudentNotesPage() {
  return (
    <Suspense fallback={<div />}>
      <NotesReader />
    </Suspense>
  );
}

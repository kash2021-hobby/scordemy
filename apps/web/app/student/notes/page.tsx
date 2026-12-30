"use client";

import { Icon } from "../../../components/icons";
import { PdfPages } from "../../../components/pdf-pages";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, fileUrl } from "../../../lib/api";
import { errorText } from "../../../lib/i18n";
import { useI18n } from "../../../lib/i18n-context";
import { loginPathHere } from "../../../lib/links";
import { pageReporter } from "../../../lib/page-reporter";
import type { GkChapter } from "../../../lib/student";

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
  const { lang, t } = useI18n();
  const fileId = params.get("fileId") ?? "";
  const title = params.get("title") ?? t("notes");
  const pages = Number(params.get("pages") ?? "0");
  const [phone, setPhone] = useState("");
  const [data, setData] = useState<ArrayBuffer | null>(null);
  const [error, setError] = useState<unknown>(null);

  const label = useMemo(() => (phone ? `${phone} · ${stampDate(new Date())}` : ""), [phone]);

  useEffect(() => {
    api<Me>("/me")
      .then((user) => {
        if (user.role !== "student") router.replace("/");
        setPhone(user.phone);
      })
      .catch(() => router.replace(loginPathHere()));
  }, [router]);

  // A GK chapter remembers how far it was read. Course notes have no such record.
  const reporter = useRef<ReturnType<typeof pageReporter> | null>(null);
  const openPage = useRef(0);
  useEffect(() => {
    let cancelled = false;
    openPage.current = 0;
    api<GkChapter[]>("/gk")
      .then((chapters) => {
        const chapter = chapters.find((row) => row.pdfId === fileId);
        if (cancelled || !chapter) return;
        reporter.current = pageReporter((page) =>
          api(`/gk/${chapter.id}/pages`, { method: "POST", body: JSON.stringify({ page }) }),
        );
        if (openPage.current > 0) reporter.current.reached(openPage.current);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      reporter.current = null;
    };
  }, [fileId]);
  const onPage = useCallback((page: number) => {
    openPage.current = Math.max(openPage.current, page);
    reporter.current?.reached(page);
  }, []);

  useEffect(() => {
    if (!fileId) return;
    let cancelled = false;
    api<{ url: string }>(`/files/${fileId}/url`, { method: "POST", body: JSON.stringify({}) })
      .then(async (signed) => {
        const response = await fetch(fileUrl(signed.url));
        if (!response.ok) throw new Error("This file link has expired.");
        const bytes = await response.arrayBuffer();
        if (!cancelled) setData(bytes);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err ?? true);
      });
    return () => {
      cancelled = true;
      setData(null);
    };
  }, [fileId]);

  const problem = !fileId ? t("notesMissing") : error ? errorText(lang, error, "notesFailed") : null;

  function download() {
    if (!data) return;
    const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title}.pdf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function back() {
    await reporter.current?.settled();
    router.back();
  }

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button type="button" aria-label={t("back")} onClick={() => void back()} style={{ border: 0, background: "transparent", padding: 0 }}>
          <Icon name="chevL" size={18} stroke={2.4} />
        </button>
        <h1 className="stu-h" style={{ margin: 0, flex: 1 }}>
          {title}
        </h1>
        <button type="button" aria-label={t("download")} onClick={download} style={{ border: 0, background: "transparent", padding: 0 }}>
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
            {pages ? t("pageSheet", { n: pages }) : t("watermarked")}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, margin: "6px 0 12px" }}>{title}</div>
          {problem ? <p style={{ color: "#ce3f45", fontSize: 14 }}>{problem}</p> : null}
          {data && !error ? (
            <PdfPages data={data} onPage={onPage} onFail={setError} />
          ) : !problem ? (
            <p style={{ fontSize: 14, color: "#5b6b7e", marginTop: 12 }}>{t("openingNotes")}</p>
          ) : null}
          <div style={{ fontSize: 13, color: "#5b6b7e", textAlign: "center", marginTop: 12 }}>
            {pages ? `${t("pagesCount", { n: pages })} · ` : ""}
            {t("numberPrinted")}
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

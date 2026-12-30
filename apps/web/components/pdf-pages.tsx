"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../lib/i18n-context";
import { Icon } from "./icons";

/**
 * Draws a PDF page by page. The browser's own PDF viewer never tells the site
 * which page is open, and the GK book needs that to know what was read.
 */
export function PdfPages({ data, onPage, onFail }: { data: ArrayBuffer; onPage: (page: number) => void; onFail: (error: unknown) => void }) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const told = useRef({ onPage, onFail });
  told.current = { onPage, onFail };

  useEffect(() => {
    const root = box.current;
    if (!root) return;
    let stopped = false;
    let close = () => {};
    void (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      if (stopped) return;
      // pdf.js takes the bytes over, so it gets its own copy.
      const task = pdfjs.getDocument({ data: data.slice(0), isEvalSupported: false });
      close = () => void task.destroy();
      const pdf = await task.promise;
      const sharp = Math.min(window.devicePixelRatio || 1, 2);
      for (let n = 1; n <= pdf.numPages && !stopped; n += 1) {
        const sheet = await pdf.getPage(n);
        const fit = root.clientWidth / sheet.getViewport({ scale: 1 }).width;
        const viewport = sheet.getViewport({ scale: fit * sharp });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.dataset.page = String(n);
        canvas.style.cssText = "display:block;width:100%;margin:0 0 10px;background:#fff";
        if (stopped) return;
        root.appendChild(canvas);
        if (n === 1) {
          setTotal(pdf.numPages);
          told.current.onPage(1);
        }
        await sheet.render({ canvasContext: canvas.getContext("2d")!, viewport }).promise;
      }
    })().catch((error: unknown) => {
      if (!stopped) told.current.onFail(error);
    });
    return () => {
      stopped = true;
      close();
      root.replaceChildren();
    };
  }, [data]);

  /** The page crossing the middle of the box. At the very end it is the last page. */
  function onScroll() {
    const root = box.current;
    if (!root) return;
    const sheets = [...root.querySelectorAll<HTMLElement>("canvas")];
    const middle = root.scrollTop + root.clientHeight / 2;
    const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 4;
    const open = atEnd ? sheets.length : sheets.filter((sheet) => sheet.offsetTop - root.offsetTop <= middle).length;
    if (open < 1 || open === page) return;
    setPage(open);
    told.current.onPage(open);
  }

  function turn(to: number) {
    const root = box.current;
    const sheet = root?.querySelector<HTMLElement>(`canvas[data-page="${to}"]`);
    if (root && sheet) root.scrollTo({ top: sheet.offsetTop - root.offsetTop });
  }

  const button = { border: 0, background: "transparent", padding: 6, display: "grid", placeItems: "center" } as const;
  return (
    <>
      <div
        ref={box}
        onScroll={onScroll}
        tabIndex={0}
        role="document"
        style={{ height: "68vh", minHeight: 420, overflowY: "auto", background: "#eef3f8", border: "1px solid #d7e2ec", borderRadius: 10 }}
      />
      {total > 0 ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 10, fontSize: 13, fontWeight: 700 }}>
          <button type="button" aria-label={t("previousPage")} disabled={page <= 1} onClick={() => turn(page - 1)} style={{ ...button, opacity: page <= 1 ? 0.35 : 1 }}>
            <Icon name="chevL" size={16} stroke={2.4} />
          </button>
          <span aria-live="polite">{t("pageOf", { n: page, total })}</span>
          <button type="button" aria-label={t("nextPage")} disabled={page >= total} onClick={() => turn(page + 1)} style={{ ...button, opacity: page >= total ? 0.35 : 1 }}>
            <Icon name="chevR" size={16} stroke={2.4} />
          </button>
        </div>
      ) : null}
    </>
  );
}

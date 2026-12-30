"use client";

import { Icon } from "./icons";
import { api } from "../lib/api";
import { courseTitle, errorText } from "../lib/i18n";
import { useI18n } from "../lib/i18n-context";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Chapter = { n: number; title: string; startS: number };

type PlayPayload = {
  videoId: string;
  n: number;
  courseName: string;
  courseNameAs: string | null;
  title: string;
  youtubeId: string;
  durationS: number;
  lastPosS: number;
  uniqueSeconds: number;
  progressPct: number;
  pdfId: string | null;
  chapters: Chapter[];
};

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLElement, opts: Record<string, unknown>) => YtPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type YtPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (s: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};

function loadApi() {
  if (window.YT?.Player) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const existing = document.querySelector("script[data-yt]");
    if (existing) {
      window.onYouTubeIframeAPIReady = () => resolve();
      return;
    }
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.dataset.yt = "1";
    window.onYouTubeIframeAPIReady = () => resolve();
    document.body.appendChild(tag);
  });
}

function mmss(s: number) {
  const n = Math.max(0, Math.floor(s));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
}

export function YoutubePlayer({
  courseId,
  videoId,
}: {
  courseId: string;
  videoId: string;
}) {
  const { lang, t } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YtPlayer | null>(null);
  const spanStart = useRef<number | null>(null);
  const lastFlush = useRef(Date.now());
  const [meta, setMeta] = useState<PlayPayload | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [duration, setDuration] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<PlayPayload>(`/courses/${courseId}/videos/${videoId}`)
      .then((payload) => {
        if (!cancelled) setMeta(payload);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err ?? true);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, videoId]);

  useEffect(() => {
    if (!meta || !host.current) return;
    let alive = true;
    void loadApi().then(() => {
      if (!alive || !host.current || !window.YT) return;
      const origin = window.location.origin;
      player.current = new window.YT.Player(host.current, {
        width: "100%",
        height: "100%",
        videoId: meta.youtubeId,
        playerVars: {
          controls: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin,
          enablejsapi: 1,
        },
        events: {
          onReady: (event: { target: YtPlayer }) => {
            setDuration(event.target.getDuration() || meta.durationS);
            if (meta.lastPosS > 0) event.target.seekTo(meta.lastPosS, true);
            setNow(meta.lastPosS);
          },
          onStateChange: (event: { data: number; target: YtPlayer }) => {
            const YT = window.YT;
            if (!YT) return;
            if (event.data === YT.PlayerState.PLAYING) {
              setPlaying(true);
              spanStart.current = event.target.getCurrentTime();
            } else {
              setPlaying(false);
              void flush(event.target);
            }
          },
        },
      });
    });
    return () => {
      alive = false;
      player.current?.destroy();
      player.current = null;
    };
  }, [meta?.youtubeId, meta?.lastPosS, meta?.durationS]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const id = setInterval(() => {
      const p = player.current;
      if (!p) return;
      setNow(p.getCurrentTime?.() ?? 0);
      if (playing && Date.now() - lastFlush.current >= 10_000) void flush(p);
    }, 1000);
    return () => clearInterval(id);
  }, [playing, courseId, videoId]);

  async function flush(p: YtPlayer) {
    const end = Math.floor(p.getCurrentTime?.() ?? 0);
    const start = Math.floor(spanStart.current ?? end);
    spanStart.current = end;
    lastFlush.current = Date.now();
    if (end <= start) return;
    await api(`/courses/${courseId}/videos/${videoId}/watch`, {
      method: "POST",
      body: JSON.stringify({ intervals: [{ start, end }] }),
    }).catch(() => undefined);
  }

  function toggle() {
    const p = player.current;
    if (!p) return;
    if (playing) p.pauseVideo();
    else p.playVideo();
  }

  function seek(s: number) {
    // Save what was watched before the jump.
    if (playing && player.current) void flush(player.current);
    player.current?.seekTo(s, true);
    spanStart.current = s;
    setNow(s);
  }

  if (!mounted) return <p style={{ color: "#5b6b7e", fontSize: 14 }}>{t("loadingPlayer")}</p>;
  if (error) return <p style={{ color: "#ce3f45", fontSize: 14 }}>{errorText(lang, error, "videoFailed")}</p>;
  if (!meta) return <p style={{ color: "#5b6b7e", fontSize: 14 }}>{t("loadingPlayer")}</p>;

  const pct = duration > 0 ? Math.min(100, (now / duration) * 100) : 0;

  const activeChapter = meta.chapters.reduce((found, chapter, index) => (chapter.startS <= now ? index : found), -1);

  const notesHref = meta.pdfId
    ? `/student/notes?${new URLSearchParams({ fileId: meta.pdfId, title: `${meta.title} · ${t("notes")}`, from: "batch" }).toString()}`
    : null;

  return (
    <div>
      <div style={{ background: "#08111C", borderRadius: 16, overflow: "hidden", color: "#fff" }}>
        <div style={{ position: "relative", background: "#0d1b2a", aspectRatio: "16 / 9" }}>
          <div ref={host} style={{ position: "absolute", inset: 0 }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "10px 12px 12px",
              background: "linear-gradient(transparent, rgba(0,0,0,.72))",
              color: "#fff",
            }}
          >
            <input
              type="range"
              aria-label={t("seekBar")}
              min={0}
              max={Math.max(1, Math.floor(duration))}
              value={Math.floor(now)}
              onChange={(e) => seek(Number(e.target.value))}
              style={{ width: "100%" }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
              <button
                type="button"
                onClick={toggle}
                style={{
                  height: 32,
                  padding: "0 12px",
                  border: 0,
                  borderRadius: 10,
                  background: "#1b60d8",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 12.5,
                }}
              >
                {playing ? t("pause") : t("play")}
              </button>
              <span style={{ fontVariantNumeric: "tabular-nums", fontSize: 12.5 }}>
                {mmss(now)} / {mmss(duration)}
              </span>
              <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.8 }}>{Math.round(pct)}%</span>
            </div>
          </div>
        </div>
        <div style={{ padding: "12px 16px 14px" }}>
          <div style={{ fontSize: 12, color: "#8FA9C6", fontWeight: 700 }}>
            {courseTitle(lang, meta.courseName, meta.courseNameAs)} · {t("videoN", { n: meta.n })}
          </div>
          <h1 style={{ margin: "2px 0 0", fontSize: 20, fontWeight: 800 }}>{meta.title}</h1>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            <span style={{ height: 24, padding: "0 8px", borderRadius: 999, background: "rgba(255,255,255,.14)", color: "#CFE0F2", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>
              <Icon name="clock" size={12} color="#CFE0F2" />
              <span style={{ marginLeft: 4 }}>{t("metaMin", { n: Math.max(1, Math.round(meta.durationS / 60)) })}</span>
            </span>
            <span style={{ height: 24, padding: "0 8px", borderRadius: 999, background: "rgba(255,255,255,.14)", color: "#CFE0F2", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>
              {t(meta.chapters.length === 1 ? "chapterOne" : "chapterMany", { n: meta.chapters.length })}
            </span>
            {notesHref ? (
              <Link
                href={notesHref}
                style={{
                  height: 24,
                  padding: "0 8px",
                  borderRadius: 999,
                  background: "rgba(233,160,32,.2)",
                  color: "#FFD79A",
                  fontSize: 11,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Icon name="file" size={12} color="#FFD79A" /> {t("notes")}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
      {meta.chapters.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <div className="stu-sec">
            <h3>{t("chapters")}</h3>
            <span style={{ marginLeft: "auto", fontSize: 12, color: "#5b6b7e" }}>{t("jumpAnywhere")}</span>
          </div>
          <div className="stu-card" style={{ overflow: "hidden" }}>
            {meta.chapters.map((chapter, index) => (
              <button
                key={chapter.n}
                type="button"
                onClick={() => seek(chapter.startS)}
                style={{
                  display: "flex",
                  width: "100%",
                  padding: "12px 14px",
                  textAlign: "left",
                  gap: 10,
                  alignItems: "center",
                  border: 0,
                  borderTop: index ? "1px solid #ebf3f9" : 0,
                  background: index === activeChapter ? "#f1f7fe" : "#fff",
                }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 7,
                    background: index === activeChapter ? "#1b60d8" : "#ebf3f9",
                    color: index === activeChapter ? "#fff" : "#5b6b7e",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {index + 1}
                </span>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 700, color: index === activeChapter ? "#1b60d8" : "#0d1b2a" }}>
                  {chapter.title}
                </span>
                <span style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, color: "#5b6b7e" }}>
                  {mmss(chapter.startS)}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {notesHref ? (
        <Link
          href={notesHref}
          className="stu-card"
          style={{ display: "flex", alignItems: "center", gap: 10, padding: 14, marginTop: 10 }}
        >
          <Icon name="down" size={16} color="#1b60d8" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 800 }}>{t("chapterNotes")}</div>
            <div style={{ fontSize: 12, color: "#5b6b7e" }}>{t("numberPrinted")}</div>
          </div>
          <span style={{ color: "#1b60d8", fontWeight: 800, fontSize: 12.5 }}>{t("open")}</span>
        </Link>
      ) : null}
    </div>
  );
}

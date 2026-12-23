"use client";

import { api } from "../lib/api";
import { useEffect, useRef, useState } from "react";

type Chapter = { n: number; title: string; startS: number };

type PlayPayload = {
  videoId: string;
  n: number;
  title: string;
  youtubeId: string;
  durationS: number;
  lastPosS: number;
  uniqueSeconds: number;
  progressPct: number;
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
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YtPlayer | null>(null);
  const spanStart = useRef<number | null>(null);
  const lastFlush = useRef(Date.now());
  const [meta, setMeta] = useState<PlayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api<PlayPayload>(`/courses/${courseId}/videos/${videoId}`)
      .then((payload) => {
        if (!cancelled) setMeta(payload);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not open the video.");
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
      const t = p.getCurrentTime?.() ?? 0;
      setNow(t);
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
    player.current?.seekTo(s, true);
    spanStart.current = s;
    setNow(s);
  }

  if (error) return <p style={{ color: "#ce3f45", fontSize: 14 }}>{error}</p>;
  if (!meta) return <p style={{ color: "#5b6b7e", fontSize: 14 }}>Loading player…</p>;

  const pct = duration > 0 ? Math.min(100, (now / duration) * 100) : 0;

  return (
    <div>
      <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", background: "#0d1b2a", aspectRatio: "16 / 9" }}>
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
              {playing ? "Pause" : "Play"}
            </button>
            <span style={{ fontVariantNumeric: "tabular-nums", fontSize: 12.5 }}>
              {mmss(now)} / {mmss(duration)}
            </span>
            <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.8 }}>{Math.round(pct)}%</span>
          </div>
        </div>
      </div>
      <h1 className="stu-h" style={{ marginTop: 16 }}>
        {meta.title}
      </h1>
      {meta.chapters.length > 0 ? (
        <div>
          <div className="stu-sec">
            <h3>Chapters</h3>
          </div>
          {meta.chapters.map((chapter) => (
            <button
              key={chapter.n}
              type="button"
              className="stu-card"
              onClick={() => seek(chapter.startS)}
              style={{
                display: "flex",
                width: "100%",
                padding: 12,
                marginBottom: 8,
                textAlign: "left",
                gap: 10,
                alignItems: "center",
                border: 0,
              }}
            >
              <span style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, color: "#1b60d8", width: 44 }}>
                {mmss(chapter.startS)}
              </span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{chapter.title}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { Icon } from "../../../components/icons";
import { api, peekApi } from "../../../lib/api";
import {
  type MockListItem,
  type MockQuestion,
  type MockResult,
  type MockStart,
} from "../../../lib/student";
import { useEffect, useRef, useState } from "react";

const PHASE_TONE: Record<MockListItem["phase"], { color: string; label: string }> = {
  "not-open": { color: "#5b6b7e", label: "Not open yet" },
  open: { color: "#0f7f4b", label: "Open now" },
  closed: { color: "#ce3f45", label: "Closed" },
};

export default function StudentMocksPage() {
  const [course, setCourse] = useState<MockListItem[]>(() => peekApi<MockListItem[]>("/mocks/course") ?? []);
  const [general, setGeneral] = useState<MockListItem[]>(() => peekApi<MockListItem[]>("/mocks/general") ?? []);
  const [active, setActive] = useState<MockStart | null>(null);
  const [preview, setPreview] = useState<MockResult | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<MockListItem[]>("/mocks/course").then(setCourse).catch(() => setCourse([]));
    api<MockListItem[]>("/mocks/general").then(setGeneral).catch(() => setGeneral([]));
  }, []);

  async function startTest(item: MockListItem) {
    setOpeningId(item.id);
    setError(null);
    try {
      const started = await api<MockStart | MockResult>(`/mocks/${item.id}/start`, { method: "POST", body: "{}" });
      if ("questions" in started) setActive(started);
      else setPreview(started);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the test");
    } finally {
      setOpeningId(null);
    }
  }

  if (active) {
    return (
      <TestRunner
        start={active}
        onExit={(result) => {
          setActive(null);
          if (result) {
            api<MockListItem[]>("/mocks/course").then(setCourse).catch(() => undefined);
            api<MockListItem[]>("/mocks/general").then(setGeneral).catch(() => undefined);
          }
        }}
      />
    );
  }

  if (preview) {
    return <ResultView result={preview} onBack={() => setPreview(null)} />;
  }

  return (
    <>
      <h1 className="stu-h">Mock tests</h1>
      {error ? <p style={{ color: "#ce3f45", fontSize: 14 }}>{error}</p> : null}
      {course.length + general.length === 0 ? (
        <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
          No mock tests are open for you yet. They appear on the batch timeline as they release.
        </div>
      ) : null}
      <div>
        <div className="stu-sec">
          <h3>Course mocks</h3>
        </div>
        {course.length === 0 ? (
          <div className="stu-card" style={{ padding: 14, fontSize: 13.5, color: "#5b6b7e" }}>
            No course mocks yet.
          </div>
        ) : null}
        {course.map((item) => (
          <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => startTest(item)} />
        ))}
      </div>
      {general.length > 0 ? (
        <div>
          <div className="stu-sec">
            <h3>Weekly general test</h3>
          </div>
          {general.map((item) => (
            <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => startTest(item)} />
          ))}
        </div>
      ) : null}
    </>
  );
}

function MockRow({
  item,
  disabled,
  onOpen,
}: {
  item: MockListItem;
  disabled: boolean;
  onOpen: () => void;
}) {
  const tone = PHASE_TONE[item.phase];
  const canOpen = item.phase === "open" && item.questionCount > 0;
  return (
    <div className="stu-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}>
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          background: "#7A4FD618",
          display: "grid",
          placeItems: "center",
          flex: "none",
        }}
      >
        <Icon name="clip" size={18} color="#7A4FD6" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14.5, fontWeight: 700 }}>{item.title}</div>
        <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>
          {item.minutes} min · {item.questionCount} questions · negative {item.negMark}
        </div>
        <div style={{ fontSize: 12, marginTop: 4, fontWeight: 700, color: tone.color }}>{tone.label}</div>
      </div>
      <button
        type="button"
        disabled={!canOpen || disabled}
        onClick={onOpen}
        style={{
          height: 32,
          padding: "0 13px",
          border: 0,
          borderRadius: 10,
          background: canOpen ? "#1b60d8" : "#d7e2ec",
          color: canOpen ? "#fff" : "#8c99a9",
          fontWeight: 800,
          fontSize: 12.5,
          cursor: canOpen && !disabled ? "pointer" : "default",
        }}
      >
        {item.phase === "not-open" ? "Locked" : item.phase === "closed" ? "Done" : "Start"}
      </button>
    </div>
  );
}

function TestRunner({ start, onExit }: { start: MockStart; onExit: (submitted: boolean) => void }) {
  const [answers, setAnswers] = useState<Record<string, number | null>>(start.answers);
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(start.remainingSeconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MockResult | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(start.closesAt);

  // Server-authoritative countdown: render from closesAt, never a local timer.
  useEffect(() => {
    const closeAt = new Date(started.current).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((closeAt - Date.now()) / 1000));
      setSecondsLeft((prev) => {
        if (remaining <= 0 && prev !== 0) void submitFinal(false);
        return remaining;
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [start.attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  function pick(question: MockQuestion, option: number) {
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
  }

  // Debounced autosave.
  useEffect(() => {
    if (!saveTimer.current) saveTimer.current = setTimeout(() => flushSave(), 800);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = null;
    };
  }, [answers]);

  async function flushSave() {
    try {
      await api(
        `/mocks/${start.mock.id}/attempts/${start.attemptId}/save`,
        { method: "POST", body: JSON.stringify({ answers }) },
      );
    } catch {
      // Silently drop autosave errors; the final submit is authoritative.
    }
  }

  async function submitFinal(auto: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ attempt: MockResult["attempt"] }>(
        `/mocks/${start.mock.id}/attempts/${start.attemptId}/submit`,
        { method: "POST", body: JSON.stringify({ answers }) },
      );
      const mockResult: MockResult = { attempt: res.attempt };
      setResult(mockResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : auto ? "The test closed before submitting." : "Could not submit.");
    } finally {
      setBusy(false);
    }
  }

  const answered = Object.values(answers).filter((v) => v !== null && v !== undefined).length;
  const total = start.questions.length;

  function mmss(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  if (result) {
    return <ResultView result={result} onBack={() => onExit(true)} />;
  }

  const q = start.questions[current];

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
        <div>
          <h1 className="stu-h" style={{ marginBottom: 2 }}>{start.mock.title}</h1>
          <div style={{ fontSize: 12.5, color: "#5b6b7e" }}>
            {answered}/{total} answered · negative marking {start.mock.negMark}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            background: secondsLeft <= 60 ? "#fbeaec" : "#e3eefd",
            color: secondsLeft <= 60 ? "#ce3f45" : "#1b60d8",
            borderRadius: 999,
            padding: "5px 12px",
            fontWeight: 800,
            fontSize: 15,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <Icon name="cal" size={14} color={secondsLeft <= 60 ? "#ce3f45" : "#1b60d8"} />
          {mmss(secondsLeft)}
        </div>
      </div>

      {error ? <p style={{ color: "#ce3f45", fontSize: 14, marginBottom: 10 }}>{error}</p> : null}

      <div className="stu-card" style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#7A4FD6" }}>
            Question {current + 1} of {total}
          </span>
          {q.difficulty ? <span style={{ fontSize: 11.5, color: "#5b6b7e", fontWeight: 700 }}>{q.difficulty}</span> : null}
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.45, marginBottom: 14 }}>{q.text}</div>
        <div style={{ display: "grid", gap: 8 }}>
          {q.options.map((option, idx) => {
            const on = answers[q.id] === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => pick(q, idx)}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1.5px solid ${on ? "#1b60d8" : "#d7e2ec"}`,
                  background: on ? "#e3eefd" : "#fff",
                  fontSize: 14,
                  fontWeight: on ? 700 : 500,
                  color: on ? "#1b60d8" : "#33465a",
                  textAlign: "left",
                  width: "100%",
                }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 11.5,
                    fontWeight: 800,
                    flex: "none",
                    background: on ? "#1b60d8" : "#e3eefd",
                    color: on ? "#fff" : "#1b60d8",
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <button
          type="button"
          disabled={current === 0}
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          style={{
            height: 38,
            padding: "0 14px",
            borderRadius: 11,
            border: 0,
            background: current === 0 ? "#d7e2ec" : "#1b60d8",
            color: current === 0 ? "#8c99a9" : "#fff",
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          Back
        </button>
        <div style={{ flex: 1 }} />
        {current < total - 1 ? (
          <button
            type="button"
            onClick={() => setCurrent((c) => Math.min(total - 1, c + 1))}
            style={{
              height: 38,
              padding: "0 16px",
              borderRadius: 11,
              border: 0,
              background: "#1b60d8",
              color: "#fff",
              fontWeight: 800,
              fontSize: 13,
            }}
          >
            Next
          </button>
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={() => void submitFinal(false)}
          style={{
            height: 38,
            padding: "0 18px",
            borderRadius: 11,
            border: 0,
            background: "#0f7f4b",
            color: "#fff",
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          {busy ? "Submitting…" : "Submit"}
        </button>
      </div>
    </>
  );
}

function ResultView({ result, onBack }: { result: MockResult; onBack: () => void }) {
  const a = result.attempt;
  return (
    <div className="stu-hero" style={{ background: "linear-gradient(140deg,#EAF3FF,#F4F9FF)" }}>
      <div className="rel" style={{ display: "grid", gap: 16, placeItems: "center", textAlign: "center" }}>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-.02em" }}>
          {a.score.toLocaleString("en-IN")}
        </div>
        <div style={{ fontSize: 13, color: "#5b6b7e", fontWeight: 700 }}>
          Rank {a.rank} of {a.attemptsCount} · {a.percentile}th percentile
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 13 }}>
          <span>Correct: <b>{a.correct}</b></span>
          <span>Wrong: <b>{a.wrong}</b></span>
          {a.accuracy !== null ? <span>Accuracy: <b>{a.accuracy}%</b></span> : null}
        </div>
        {a.weakChapters && a.weakChapters.length > 0 ? (
          <div style={{ fontSize: 13, color: "#5b6b7e", maxWidth: 420 }}>
            Weak chapters: {a.weakChapters.join(" · ")}
          </div>
        ) : null}
        {a.review && a.review.length > 0 ? (
          <div style={{ textAlign: "left", width: "100%", display: "grid", gap: 8 }}>
            {a.review.slice(0, 5).map((item) => (
              <div key={item.questionId} className="stu-card" style={{ padding: 12, fontSize: 13 }}>
                <div style={{ fontWeight: 700 }}>{item.text}</div>
                <div style={{ color: "#5b6b7e", marginTop: 4 }}>Correct: {item.correctText}</div>
                {item.explanation ? <div style={{ marginTop: 4 }}>{item.explanation}</div> : null}
              </div>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          onClick={onBack}
          style={{
            height: 36,
            padding: "0 18px",
            border: 0,
            borderRadius: 11,
            background: "#1b60d8",
            color: "#fff",
            fontWeight: 800,
            fontSize: 13,
            marginTop: 6,
          }}
        >
          Back to mocks
        </button>
      </div>
    </div>
  );
}

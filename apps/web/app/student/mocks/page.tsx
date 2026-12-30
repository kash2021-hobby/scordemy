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
  const [intro, setIntro] = useState<MockListItem | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<MockListItem[]>("/mocks/course").then(setCourse).catch(() => setCourse([]));
    api<MockListItem[]>("/mocks/general").then(setGeneral).catch(() => setGeneral([]));
  }, []);

  /** A new test opens its instructions first. A started or finished one opens directly. */
  function openMock(item: MockListItem) {
    setError(null);
    if (item.attemptStatus === "none") setIntro(item);
    else void startTest(item);
  }

  async function startTest(item: MockListItem) {
    setOpeningId(item.id);
    setError(null);
    try {
      const started = await api<MockStart | MockResult>(`/mocks/${item.id}/start`, { method: "POST", body: "{}" });
      if ("questions" in started) setActive(started);
      else setPreview(started);
      setIntro(null);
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

  if (intro) {
    return (
      <MockIntro
        item={intro}
        busy={openingId === intro.id}
        error={error}
        onBack={() => {
          setIntro(null);
          setError(null);
        }}
        onStart={() => void startTest(intro)}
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
          <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => openMock(item)} />
        ))}
      </div>
      {general.length > 0 ? (
        <div>
          <div className="stu-sec">
            <h3>Weekly general test</h3>
          </div>
          {general.map((item) => (
            <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => openMock(item)} />
          ))}
        </div>
      ) : null}
    </>
  );
}

/** Handoff "Instructions" step: what the test is, before the timer matters. */
function MockIntro({
  item,
  busy,
  error,
  onBack,
  onStart,
}: {
  item: MockListItem;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  onStart: () => void;
}) {
  const facts: Array<[string, string]> = [
    [String(item.questionCount), "Questions"],
    [`${item.minutes} min`, "Duration"],
    [item.negMark ? `−${item.negMark}` : "0", "Per wrong"],
  ];
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <button
          type="button"
          aria-label="Back to mocks"
          onClick={onBack}
          style={{
            width: 40,
            height: 40,
            borderRadius: 13,
            border: "1px solid #dce8f2",
            background: "#fff",
            display: "grid",
            placeItems: "center",
            flex: "none",
          }}
        >
          <Icon name="chevL" size={18} color="#0d1b2a" />
        </button>
        <h1 className="stu-h" style={{ marginBottom: 0 }}>
          {item.title}
        </h1>
      </div>
      <div className="stu-card" style={{ padding: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, textAlign: "center" }}>
          {facts.map(([value, label]) => (
            <div key={label} style={{ background: "#edf5fb", borderRadius: 12, padding: "12px 4px" }}>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{value}</div>
              <div style={{ fontSize: 12, color: "#5b6b7e" }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#5b6b7e", margin: "18px 0 8px" }}>
          Instructions
        </div>
        <ol style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.7, color: "#28384b" }}>
          <li>The timer runs on the server. Leaving the page does not pause it.</li>
          <li>
            +1 for a correct answer, {item.negMark ? `−${item.negMark}` : "0"} for a wrong one, 0 if you skip.
          </li>
          <li>Use &quot;Mark for review&quot; to come back to a question later.</li>
          <li>You get one attempt. The test is submitted automatically when time runs out.</li>
        </ol>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 14 }}>{error}</p> : null}
      <button type="button" className="btnp" disabled={busy} onClick={onStart} style={{ marginTop: 16 }}>
        {busy ? "Opening…" : "Start test"}
      </button>
    </>
  );
}

function openLabel(item: MockListItem) {
  if (item.attemptStatus === "submitted") return "Result";
  if (item.phase === "not-open") return "Locked";
  if (item.phase === "closed") return "Closed";
  return item.attemptStatus === "started" ? "Resume" : "Start";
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
  const canOpen = item.attemptStatus === "submitted" || (item.phase === "open" && item.questionCount > 0);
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
        {openLabel(item)}
      </button>
    </div>
  );
}

function TestRunner({ start, onExit }: { start: MockStart; onExit: (submitted: boolean) => void }) {
  const [answers, setAnswers] = useState<Record<string, number | null>>(start.answers);
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(start.remainingSeconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MockResult | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The timer callback outlives the render it was made in, so it reads answers from here.
  const latest = useRef(answers);
  latest.current = answers;
  const autoSubmitted = useRef(false);

  // Count down the seconds the server gave us. The device clock can be wrong, so
  // it is only used to measure time passing, never compared with closesAt.
  useEffect(() => {
    const deadline = Date.now() + start.remainingSeconds * 1000;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !autoSubmitted.current) {
        autoSubmitted.current = true;
        void submitFinal(true);
      }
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
        { method: "POST", body: JSON.stringify({ answers: latest.current }) },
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
  const markedCount = Object.values(marked).filter(Boolean).length;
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
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 12.5, color: "#5b6b7e", fontWeight: 700 }}>Mock test · {start.mock.title}</div>
          <h1 className="stu-h" style={{ marginBottom: 0 }}>
            Question {current + 1} of {total}
          </h1>
        </div>
        <div
          style={{
            background: secondsLeft <= 60 ? "#ce3f45" : "#0d1b2a",
            color: "#fff",
            borderRadius: 9,
            padding: "6px 10px",
            fontWeight: 800,
            fontSize: 15,
            fontVariantNumeric: "tabular-nums",
            fontFamily: "var(--mono), ui-monospace, monospace",
          }}
        >
          {mmss(secondsLeft)}
        </div>
      </div>
      <div className="bar" style={{ height: 4, marginBottom: 14 }}>
        <i style={{ width: `${total ? ((current + 1) / total) * 100 : 0}%`, background: "#5b54c8" }} />
      </div>

      {error ? <p style={{ color: "#ce3f45", fontSize: 14, marginBottom: 10 }}>{error}</p> : null}

      <div className="stu-card" style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span className="tinychip" style={{ background: "#eae9fa", color: "#5b54c8" }}>
            +1 · −{start.mock.negMark}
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

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 16 }}>
        <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#5b6b7e" }}>
          Question palette
        </div>
        <div style={{ fontSize: 12, color: "#5b6b7e" }}>
          {answered} answered · {markedCount} marked
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(34px, 1fr))", gap: 6, marginTop: 8 }}>
        {start.questions.map((item, index) => {
          const isCurrent = index === current;
          const isMarked = Boolean(marked[item.id]);
          const isAnswered = answers[item.id] !== null && answers[item.id] !== undefined;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrent(index)}
              style={{
                height: 34,
                borderRadius: 8,
                border: isCurrent ? "2px solid #1b60d8" : 0,
                background: isCurrent ? "#0d1b2a" : isMarked ? "#fff4de" : isAnswered ? "#ddf3e7" : "#ebf3f9",
                color: isCurrent ? "#fff" : isMarked ? "#7a4a00" : isAnswered ? "#0a5c38" : "#5b6b7e",
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <button
          type="button"
          onClick={() => setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
          style={{
            height: 38,
            padding: "0 14px",
            borderRadius: 11,
            border: "1.5px solid #d7e2ec",
            background: "#fff",
            color: "#28384b",
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          {marked[q.id] ? "Unmark" : "Mark for review"}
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
              background: "#5b54c8",
              color: "#fff",
              fontWeight: 800,
              fontSize: 13,
            }}
          >
            Save & next
          </button>
        ) : (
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
        )}
      </div>
      {current < total - 1 ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => void submitFinal(false)}
          style={{
            marginTop: 10,
            border: 0,
            background: "transparent",
            color: "#1b60d8",
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          {busy ? "Submitting…" : "Submit test"}
        </button>
      ) : null}
      <p style={{ fontSize: 12.5, color: "#5b6b7e", marginTop: 10 }}>
        Answers save automatically. The timer is on our server — closing the page does not stop it.
      </p>
    </>
  );
}

function ResultView({ result, onBack }: { result: MockResult; onBack: () => void }) {
  const a = result.attempt;
  const total = a.questionCount ?? a.correct + a.wrong + (a.skipped ?? 0);
  const skipped = a.skipped ?? Math.max(0, total - a.correct - a.wrong);
  const negative = a.wrong * a.negMark;
  return (
    <>
      <div className="stu-hero" style={{ background: "linear-gradient(155deg,#EEF0FC 0%,#F4F8FD 46%,#EAF6EF 100%)", marginBottom: 14 }}>
        <div className="rel">
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>Mock result</div>
            <span className="tinychip" style={{ marginLeft: "auto", background: "#eae9fa", color: "#5b54c8" }}>
              Released
            </span>
          </div>
          <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 4 }}>{a.mockTitle ?? "Mock test"}</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16, marginTop: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>Your score</div>
              <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-.03em", lineHeight: 1 }}>
                {a.score.toLocaleString("en-IN")}
                <span style={{ fontSize: 16, color: "#8c99a9" }}>/{total || "—"}</span>
              </div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>Rank</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#5b54c8" }}>
                {a.rank.toLocaleString("en-IN")}{" "}
                <span style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>of {a.attemptsCount.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
            <span className="tinychip" style={{ background: "#ddf3e7", color: "#0a5c38" }}>
              Top {Math.max(1, 100 - a.percentile)}%
            </span>
            {a.accuracy !== null ? (
              <span className="tinychip b">Accuracy {a.accuracy}%</span>
            ) : null}
            <span className="tinychip r">{negative ? `−${negative}` : "No"} negative</span>
          </div>
          <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 10 }}>
            {a.correct} correct · {a.wrong} wrong · {skipped} skipped
          </div>
        </div>
      </div>
      {a.weakChapters && a.weakChapters.length > 0 ? (
        <div className="stu-card" style={{ padding: 16, marginBottom: 12, background: "linear-gradient(120deg,#FFF8EC,#fff)", borderColor: "#F7E0B4" }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: "#7a4a00" }}>
            {a.weakChapters.length === 1 ? "One chapter needs work" : `${a.weakChapters.length} chapters need work`}
          </div>
          <div style={{ fontSize: 13, color: "#6B5124", marginTop: 6 }}>{a.weakChapters.join(" · ")}</div>
        </div>
      ) : null}
      {a.review && a.review.length > 0 ? (
        <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
          {a.review.slice(0, 5).map((item) => (
            <div key={item.questionId} className="stu-card" style={{ padding: 12, fontSize: 13 }}>
              <div style={{ fontWeight: 700 }}>{item.text}</div>
              <div style={{ color: "#5b6b7e", marginTop: 4 }}>Correct: {item.correctText}</div>
              {item.explanation ? <div style={{ marginTop: 4 }}>{item.explanation}</div> : null}
            </div>
          ))}
        </div>
      ) : null}
      <p style={{ fontSize: 12.5, color: "#5b6b7e" }}>Results are shared with the admin and your counselor.</p>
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
        }}
      >
        Back to mocks
      </button>
    </>
  );
}

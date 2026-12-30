"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Icon } from "../../../../components/icons";
import { api, peekApi } from "../../../../lib/api";

type Question = {
  id: string;
  position: number;
  text: string;
  options: string[];
  answerIdx: number;
  explanation: string | null;
  difficulty: string | null;
  approved: boolean;
};

type MockDetail = {
  id: string;
  title: string;
  courseName: string | null;
  minutes: number;
  negMark: number;
  opensAt: string | null;
  closesAt: string | null;
  phase: "not-open" | "open" | "closed";
  /** Students who have started. Above zero, only wording can change. */
  attempts: number;
  questions: Question[];
};

const PHASE = { "not-open": ["Not open yet", "v"], open: ["Open now", "b"], closed: ["Closed", "o"] } as const;
const LETTERS = ["A", "B", "C", "D"];
const LEVELS = ["basic", "intermediate", "advanced"];
const WIDE = { width: "min(520px, 60%)" };

/** A datetime-local value in India time, whatever the computer's own time zone is. */
function toField(iso: string | null) {
  if (!iso) return "";
  return new Date(new Date(iso).getTime() + 330 * 60 * 1000).toISOString().slice(0, 16);
}

function fromField(value: string) {
  return value ? new Date(`${value}:00+05:30`).toISOString() : null;
}

export default function MockQuestionsPage() {
  const { id } = useParams<{ id: string }>();
  const path = `/admin/mocks/${id}`;
  const [mock, setMock] = useState<MockDetail | null>(() => peekApi<MockDetail>(path));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<MockDetail>(path)
      .then(setMock)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the mock"));
  }, [path]);

  async function remove(question: Question, number: number) {
    if (!window.confirm(`Delete question ${number}?`)) return;
    setError(null);
    try {
      setMock(await api<MockDetail>(`${path}/questions/${question.id}`, { method: "DELETE" }));
      if (editingId === question.id) setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the question");
    }
  }

  const locked = (mock?.attempts ?? 0) > 0;

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>{mock?.title ?? "Mock"}</h4>
          <div className="sub">
            {mock
              ? `${mock.courseName ?? "Weekly general"} · ${mock.questions.length} ${mock.questions.length === 1 ? "question" : "questions"} · ${mock.minutes} min`
              : error
                ? ""
                : "Loading…"}
          </div>
        </div>
        <span style={{ flex: 1 }} />
        {mock ? <span className={`tinychip ${PHASE[mock.phase][1]}`}>{PHASE[mock.phase][0]}</span> : null}
        <Link className="export-btn" href="/admin/mocks">
          All mocks
        </Link>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 13 }}>{error}</p> : null}
      {mock && locked ? (
        <div className="panel">
          <p style={{ fontSize: 13.5 }}>
            {mock.attempts === 1 ? "1 student has" : `${mock.attempts} students have`} started this mock. You can still
            correct wording, but not the answers, the number of questions, or the timing.
          </p>
        </div>
      ) : null}
      {mock ? (
        <>
          <SettingsForm
            key={`${mock.minutes}-${mock.negMark}-${mock.opensAt}-${mock.closesAt}`}
            mock={mock}
            path={path}
            locked={locked}
            onSaved={setMock}
          />
          {mock.questions.map((question, index) =>
            editingId === question.id ? (
              <QuestionForm
                key={question.id}
                path={path}
                number={index + 1}
                question={question}
                locked={locked}
                onSaved={(next) => {
                  setMock(next);
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="panel" key={question.id}>
                <h5>
                  <span>
                    Question {index + 1}
                    {question.difficulty ? ` · ${question.difficulty}` : ""}
                  </span>
                  <span style={{ display: "flex", gap: 6 }}>
                    <button className="export-btn" type="button" onClick={() => setEditingId(question.id)}>
                      Edit
                    </button>
                    {locked ? null : (
                      <button
                        className="export-btn"
                        type="button"
                        style={{ color: "#ce3f45" }}
                        onClick={() => void remove(question, index + 1)}
                      >
                        Delete
                      </button>
                    )}
                  </span>
                </h5>
                <div className="panel-body" style={{ fontSize: 14 }}>
                  <div style={{ fontWeight: 700, color: "#0d1b2a", whiteSpace: "pre-wrap" }}>{question.text}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
                    {question.options.map((option, optionIndex) => {
                      const right = optionIndex === question.answerIdx;
                      return (
                        <div
                          key={optionIndex}
                          style={{
                            display: "flex",
                            gap: 9,
                            padding: "9px 12px",
                            borderRadius: 10,
                            border: `1px solid ${right ? "#15924a" : "#dce8f2"}`,
                            background: right ? "#effaf3" : "#fff",
                          }}
                        >
                          <b style={{ color: right ? "#0f7f4b" : "#8c99a9" }}>{LETTERS[optionIndex]}</b>
                          <span style={{ flex: 1 }}>{option}</span>
                          {right ? <span style={{ fontSize: 12, fontWeight: 800, color: "#0f7f4b" }}>Correct</span> : null}
                        </div>
                      );
                    })}
                  </div>
                  {question.explanation ? (
                    <div style={{ marginTop: 11, fontSize: 13, color: "#5b6b7e" }}>{question.explanation}</div>
                  ) : null}
                </div>
              </div>
            ),
          )}
          {locked ? null : (
            <QuestionForm
              key={`new-${mock.questions.length}`}
              path={path}
              number={mock.questions.length + 1}
              locked={false}
              onSaved={setMock}
            />
          )}
        </>
      ) : null}
    </>
  );
}

function SettingsForm({
  mock,
  path,
  locked,
  onSaved,
}: {
  mock: MockDetail;
  path: string;
  locked: boolean;
  onSaved: (next: MockDetail) => void;
}) {
  const [minutes, setMinutes] = useState(String(mock.minutes));
  const [negMark, setNegMark] = useState(String(mock.negMark));
  const [opensAt, setOpensAt] = useState(toField(mock.opensAt));
  const [closesAt, setClosesAt] = useState(toField(mock.closesAt));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onSaved(
        await api<MockDetail>(path, {
          method: "PATCH",
          body: JSON.stringify({
            minutes: Number(minutes),
            negMark: Number(negMark),
            opensAt: fromField(opensAt),
            closesAt: fromField(closesAt),
          }),
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the settings");
    } finally {
      setBusy(false);
    }
  }

  const hint = !opensAt
    ? "No opening time: students can take it any day and get the full duration."
    : closesAt
      ? "Students can start any time in between and get the full duration, up to the closing time."
      : `Everyone takes it together: it closes ${minutes || "0"} minutes after opening.`;

  return (
    <div className="panel">
      <h5>Timing and marking</h5>
      <form onSubmit={save}>
        <fieldset disabled={locked || busy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
          <label className="fieldrow">
            <span>Duration (minutes)</span>
            <input
              className="field"
              type="number"
              min={1}
              max={300}
              required
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            />
          </label>
          <label className="fieldrow">
            <span>Marks lost per wrong answer</span>
            <input
              className="field"
              type="number"
              min={0}
              max={1}
              step="any"
              required
              value={negMark}
              onChange={(event) => setNegMark(event.target.value)}
            />
          </label>
          <label className="fieldrow">
            <span>Opens (India time)</span>
            <input
              className="field"
              type="datetime-local"
              value={opensAt}
              onChange={(event) => setOpensAt(event.target.value)}
            />
          </label>
          <label className="fieldrow">
            <span>Closes (optional)</span>
            <input
              className="field"
              type="datetime-local"
              value={closesAt}
              onChange={(event) => setClosesAt(event.target.value)}
            />
          </label>
          <div className="fieldrow">
            <span style={{ color: error ? "#ce3f45" : "#5b6b7e" }}>{error ?? hint}</span>
            {locked ? null : (
              <button className="grant-btn" type="submit">
                {busy ? "Saving…" : "Save"}
              </button>
            )}
          </div>
        </fieldset>
      </form>
    </div>
  );
}

function QuestionForm({
  path,
  number,
  question,
  locked,
  onSaved,
  onCancel,
}: {
  path: string;
  number: number;
  question?: Question;
  locked: boolean;
  onSaved: (next: MockDetail) => void;
  onCancel?: () => void;
}) {
  const [text, setText] = useState(question?.text ?? "");
  const [options, setOptions] = useState<string[]>(question?.options ?? ["", "", "", ""]);
  const [answerIdx, setAnswerIdx] = useState<number | null>(question?.answerIdx ?? null);
  const [explanation, setExplanation] = useState(question?.explanation ?? "");
  const [difficulty, setDifficulty] = useState(question?.difficulty ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const levels = difficulty && !LEVELS.includes(difficulty) ? [...LEVELS, difficulty] : LEVELS;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (answerIdx === null) {
      setError("Mark the correct option.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onSaved(
        await api<MockDetail>(question ? `${path}/questions/${question.id}` : `${path}/questions`, {
          method: question ? "PATCH" : "POST",
          body: JSON.stringify({ text, options, answerIdx, explanation, difficulty }),
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the question");
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h5>{question ? `Edit question ${number}` : `Add question ${number}`}</h5>
      <form onSubmit={save}>
        <label className="fieldrow" style={{ alignItems: "flex-start" }}>
          <span>Question</span>
          <textarea
            className="field"
            style={{ ...WIDE, height: 72, padding: 9, fontFamily: "inherit" }}
            value={text}
            onChange={(event) => setText(event.target.value)}
            required
          />
        </label>
        {options.map((option, index) => (
          <div className="fieldrow" key={index}>
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="radio"
                name={`answer-${question?.id ?? "new"}`}
                checked={answerIdx === index}
                disabled={locked}
                onChange={() => setAnswerIdx(index)}
              />
              Option {LETTERS[index]}
              {answerIdx === index ? <b style={{ color: "#0f7f4b", fontSize: 12 }}>Correct</b> : null}
            </label>
            <input
              className="field"
              style={{ ...WIDE, fontFamily: "inherit" }}
              aria-label={`Option ${LETTERS[index]} text`}
              value={option}
              onChange={(event) =>
                setOptions((current) => current.map((value, at) => (at === index ? event.target.value : value)))
              }
              required
            />
          </div>
        ))}
        <label className="fieldrow" style={{ alignItems: "flex-start" }}>
          <span>Explanation (optional)</span>
          <textarea
            className="field"
            style={{ ...WIDE, height: 56, padding: 9, fontFamily: "inherit" }}
            value={explanation}
            onChange={(event) => setExplanation(event.target.value)}
            placeholder="Shown to the student after the test"
          />
        </label>
        <label className="fieldrow">
          <span>Difficulty</span>
          <select className="field" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option value="">Not set</option>
            {levels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
        <div className="fieldrow">
          <span style={{ color: error ? "#ce3f45" : "#5b6b7e" }}>
            {error ?? "Pick the correct option with the round button."}
          </span>
          <span style={{ display: "flex", gap: 6 }}>
            {onCancel ? (
              <button className="export-btn" type="button" onClick={onCancel}>
                Cancel
              </button>
            ) : null}
            <button className="grant-btn" type="submit" disabled={busy}>
              {question ? null : <Icon name="plus" size={9} color="#fff" />}
              {busy ? "Saving…" : question ? "Save question" : "Add question"}
            </button>
          </span>
        </div>
      </form>
    </div>
  );
}

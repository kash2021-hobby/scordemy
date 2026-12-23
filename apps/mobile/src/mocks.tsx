import { colors } from "./tokens";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "./api";
import { Icon } from "./icons";
import { PullRefresh, usePullRefresh } from "./refresh";
import { Text } from "./type";

type MockListItem = {
  id: string;
  title: string;
  general: boolean;
  minutes: number;
  negMark: number;
  questionCount: number;
  phase: "not-open" | "open" | "closed";
};

type MockQuestion = {
  id: string;
  text: string;
  options: string[];
  difficulty: string | null;
};

type MockStart = {
  mock: { id: string; title: string; general: boolean; minutes: number; negMark: number };
  attemptId: string;
  questions: MockQuestion[];
  answers: Record<string, number | null>;
  closesAt: string;
  remainingSeconds: number;
  submitted: boolean;
};

type MockResult = {
  attempt: {
    id: string;
    submittedAt: string | null;
    correct: number;
    wrong: number;
    score: number;
    rank: number;
    percentile: number;
    accuracy: number | null;
    attemptsCount: number;
    negMark: number;
    weakChapters?: string[];
    review?: Array<{
      questionId: string;
      text: string;
      chosen: number | null;
      correctText: string;
      explanation: string | null;
    }>;
  };
};

const PHASE: Record<MockListItem["phase"], { color: string; label: string }> = {
  "not-open": { color: colors.mut, label: "Not open yet" },
  open: { color: colors.green, label: "Open now" },
  closed: { color: colors.red, label: "Closed" },
};

function isStart(value: MockStart | MockResult): value is MockStart {
  return "questions" in value && Array.isArray(value.questions);
}

export function StudentMocks({ token }: { token: string }) {
  const insets = useSafeAreaInsets();
  const [course, setCourse] = useState<MockListItem[]>([]);
  const [general, setGeneral] = useState<MockListItem[]>([]);
  const [active, setActive] = useState<MockStart | null>(null);
  const [preview, setPreview] = useState<MockResult | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [nextCourse, nextGeneral] = await Promise.all([
        api<MockListItem[]>("/mocks/course", undefined, token),
        api<MockListItem[]>("/mocks/general", undefined, token),
      ]);
      setCourse(nextCourse);
      setGeneral(nextGeneral);
    } catch {
      // Keep the last list if a refresh fails.
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);
  const { refreshing, onRefresh } = usePullRefresh(load);

  async function startTest(item: MockListItem) {
    setOpeningId(item.id);
    setError(null);
    try {
      const started = await api<MockStart | MockResult>(`/mocks/${item.id}/start`, { method: "POST", body: "{}" }, token);
      if (isStart(started)) setActive(started);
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
        token={token}
        start={active}
        onExit={(submitted) => {
          setActive(null);
          if (submitted) void load();
        }}
      />
    );
  }

  if (preview) {
    return <ResultCard result={preview} onBack={() => setPreview(null)} />;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
    >
      <Text style={styles.heading}>Mock tests</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {course.length + general.length === 0 ? (
        <Text style={styles.empty}>No mock tests are open for you yet. They appear on the batch timeline as they release.</Text>
      ) : null}
      <Text style={styles.section}>Course mocks</Text>
      {course.length === 0 ? <Text style={styles.empty}>No course mocks yet.</Text> : null}
      {course.map((item) => (
        <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => void startTest(item)} />
      ))}
      {general.length > 0 ? (
        <>
          <Text style={styles.section}>Weekly general test</Text>
          {general.map((item) => (
            <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => void startTest(item)} />
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

function MockRow({ item, disabled, onOpen }: { item: MockListItem; disabled: boolean; onOpen: () => void }) {
  const tone = PHASE[item.phase];
  const canOpen = item.phase === "open" && item.questionCount > 0;
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Icon name="clip" size={18} color="#7A4FD6" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.meta}>
          {item.minutes} min · {item.questionCount} questions · negative {item.negMark}
        </Text>
        <Text style={[styles.phase, { color: tone.color }]}>{tone.label}</Text>
      </View>
      <Pressable
        onPress={onOpen}
        disabled={!canOpen || disabled}
        style={[styles.startBtn, { backgroundColor: canOpen ? colors.blue : colors.line }]}
      >
        <Text style={[styles.startText, { color: canOpen ? colors.white : colors.mut2 }]}>
          {item.phase === "not-open" ? "Locked" : item.phase === "closed" ? "Done" : "Start"}
        </Text>
      </Pressable>
    </View>
  );
}

function TestRunner({
  token,
  start,
  onExit,
}: {
  token: string;
  start: MockStart;
  onExit: (submitted: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const [answers, setAnswers] = useState<Record<string, number | null>>(start.answers);
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(start.remainingSeconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MockResult | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const closeAt = new Date(start.closesAt).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((closeAt - Date.now()) / 1000));
      setSecondsLeft((prev) => {
        if (remaining <= 0 && prev !== 0) void submitFinal();
        return remaining;
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [start.attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void api(
        `/mocks/${start.mock.id}/attempts/${start.attemptId}/save`,
        { method: "POST", body: JSON.stringify({ answers }) },
        token,
      ).catch(() => undefined);
    }, 800);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [answers, start.attemptId, start.mock.id, token]);

  async function submitFinal() {
    setBusy(true);
    setError(null);
    try {
      const res = await api<MockResult>(
        `/mocks/${start.mock.id}/attempts/${start.attemptId}/submit`,
        { method: "POST", body: JSON.stringify({ answers }) },
        token,
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return <ResultCard result={result} onBack={() => onExit(true)} />;
  }

  const q = start.questions[current];
  const total = start.questions.length;
  const answered = Object.values(answers).filter((value) => value !== null && value !== undefined).length;

  function mmss(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: 28 }]}
    >
      <View style={styles.runnerHead}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>{start.mock.title}</Text>
          <Text style={styles.meta}>
            {answered}/{total} answered · negative marking {start.mock.negMark}
          </Text>
        </View>
        <View style={[styles.timer, secondsLeft <= 60 ? styles.timerHot : null]}>
          <Text style={[styles.timerText, secondsLeft <= 60 ? { color: colors.red } : null]}>{mmss(secondsLeft)}</Text>
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {q ? (
        <View style={styles.cardCol}>
          <Text style={styles.qKicker}>
            Question {current + 1} of {total}
            {q.difficulty ? ` · ${q.difficulty}` : ""}
          </Text>
          <Text style={styles.qText}>{q.text}</Text>
          {q.options.map((option, idx) => {
            const on = answers[q.id] === idx;
            return (
              <Pressable
                key={idx}
                onPress={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                style={[styles.option, on ? styles.optionOn : null]}
              >
                <Text style={[styles.optionLetter, on ? styles.optionLetterOn : null]}>
                  {String.fromCharCode(65 + idx)}
                </Text>
                <Text style={[styles.optionText, on ? { color: colors.blue, fontWeight: "700" } : null]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <View style={styles.navRow}>
        <Pressable
          disabled={current === 0}
          onPress={() => setCurrent((c) => Math.max(0, c - 1))}
          style={[styles.navBtn, { backgroundColor: current === 0 ? colors.line : colors.blue }]}
        >
          <Text style={[styles.navText, { color: current === 0 ? colors.mut2 : colors.white }]}>Back</Text>
        </Pressable>
        {current < total - 1 ? (
          <Pressable onPress={() => setCurrent((c) => Math.min(total - 1, c + 1))} style={styles.navBtn}>
            <Text style={styles.navText}>Next</Text>
          </Pressable>
        ) : null}
        <Pressable disabled={busy} onPress={() => void submitFinal()} style={[styles.navBtn, { backgroundColor: colors.green }]}>
          <Text style={styles.navText}>{busy ? "Submitting…" : "Submit"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function ResultCard({ result, onBack }: { result: MockResult; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const a = result.attempt;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}>
      <Text style={styles.score}>{a.score.toLocaleString("en-IN")}</Text>
      <Text style={styles.metaBold}>
        Rank {a.rank} of {a.attemptsCount} · {a.percentile}th percentile
      </Text>
      <Text style={styles.meta}>
        Correct {a.correct} · Wrong {a.wrong}
        {a.accuracy !== null ? ` · Accuracy ${a.accuracy}%` : ""}
      </Text>
      {a.weakChapters && a.weakChapters.length > 0 ? (
        <Text style={[styles.meta, { marginTop: 10 }]}>Weak chapters: {a.weakChapters.join(" · ")}</Text>
      ) : null}
      {(a.review ?? []).slice(0, 5).map((item) => (
        <View key={item.questionId} style={styles.cardCol}>
          <Text style={styles.title}>{item.text}</Text>
          <Text style={styles.meta}>Correct: {item.correctText}</Text>
          {item.explanation ? <Text style={styles.meta}>{item.explanation}</Text> : null}
        </View>
      ))}
      <Pressable onPress={onBack} style={[styles.navBtn, { alignSelf: "flex-start", marginTop: 16 }]}>
        <Text style={styles.navText}>Back to mocks</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 28 },
  heading: { fontSize: 22, fontWeight: "800", color: colors.ink },
  section: {
    fontSize: 11.5,
    fontWeight: "800",
    color: colors.mut,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginTop: 16,
    marginBottom: 8,
  },
  empty: { fontSize: 14, color: colors.mut, marginTop: 8 },
  error: { color: colors.red, fontSize: 14, marginTop: 8 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  cardCol: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 8,
    marginTop: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#7A4FD618",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 14.5, fontWeight: "700", color: colors.ink },
  meta: { fontSize: 12.5, color: colors.mut, marginTop: 3 },
  metaBold: { fontSize: 13, fontWeight: "700", color: colors.mut, marginTop: 6, textAlign: "center" },
  phase: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  startBtn: { height: 32, paddingHorizontal: 13, borderRadius: 10, justifyContent: "center" },
  startText: { fontWeight: "800", fontSize: 12.5 },
  runnerHead: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
  timer: {
    backgroundColor: colors.blueL,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  timerHot: { backgroundColor: colors.redL },
  timerText: { fontWeight: "800", fontSize: 15, color: colors.blue, fontVariant: ["tabular-nums"] },
  qKicker: { fontSize: 12, fontWeight: "800", color: "#7A4FD6" },
  qText: { fontSize: 16, fontWeight: "700", color: colors.ink, lineHeight: 22 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  optionOn: { borderColor: colors.blue, backgroundColor: colors.blueL },
  optionLetter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    textAlign: "center",
    lineHeight: 22,
    fontSize: 11.5,
    fontWeight: "800",
    backgroundColor: colors.blueL,
    color: colors.blue,
    overflow: "hidden",
  },
  optionLetterOn: { backgroundColor: colors.blue, color: colors.white },
  optionText: { flex: 1, fontSize: 14, color: colors.ink2 },
  navRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14, flexWrap: "wrap" },
  navBtn: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 11,
    backgroundColor: colors.blue,
    justifyContent: "center",
  },
  navText: { color: colors.white, fontWeight: "800", fontSize: 13 },
  score: { fontSize: 30, fontWeight: "800", color: colors.ink, textAlign: "center", marginTop: 24 },
});

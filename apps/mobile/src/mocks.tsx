import { colors } from "./tokens";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "./api";
import { errorText, type I18nKey } from "./i18n";
import { useI18n } from "./i18n-context";
import { Icon } from "./icons";
import { PullRefresh, usePullRefresh } from "./refresh";
import { useSecureScreen } from "./secure-screen";
import { Text } from "./type";

type MockListItem = {
  id: string;
  title: string;
  general: boolean;
  minutes: number;
  negMark: number;
  questionCount: number;
  phase: "not-open" | "open" | "closed";
  attemptStatus: "none" | "started" | "submitted";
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
    mockTitle?: string;
    submittedAt: string | null;
    correct: number;
    wrong: number;
    score: number;
    rank: number;
    percentile: number;
    accuracy: number | null;
    attemptsCount: number;
    negMark: number;
    questionCount?: number;
    skipped?: number;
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

const PHASE: Record<MockListItem["phase"], { color: string; label: I18nKey }> = {
  "not-open": { color: colors.mut, label: "notOpenYet" },
  open: { color: colors.green, label: "openNow" },
  closed: { color: colors.red, label: "closed" },
};

function isStart(value: MockStart | MockResult): value is MockStart {
  return "questions" in value && Array.isArray(value.questions);
}

export function StudentMocks({
  token,
  linkedMockId,
  onLinkUsed,
  onTestChange,
}: {
  token: string;
  /** A test to open straight away, from a link or a timeline row. */
  linkedMockId: string | null;
  onLinkUsed: () => void;
  /** True while a test is running, so the shell can hide the tab bar. */
  onTestChange: (running: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [loaded, setLoaded] = useState(false);
  const [course, setCourse] = useState<MockListItem[]>([]);
  const [general, setGeneral] = useState<MockListItem[]>([]);
  const [active, setActive] = useState<MockStart | null>(null);
  const [preview, setPreview] = useState<MockResult | null>(null);
  const [intro, setIntro] = useState<MockListItem | null>(null);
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
      setLoaded(true);
    } catch {
      // Keep the last list if a refresh fails.
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);
  const { refreshing, onRefresh } = usePullRefresh(load);

  useEffect(() => {
    if (!linkedMockId || !loaded) return;
    onLinkUsed();
    setPreview(null);
    setIntro(null);
    const linked = [...course, ...general].find((item) => item.id === linkedMockId);
    if (!linked) setError(t("mockNotFound"));
    else if (canOpenMock(linked)) openMock(linked);
  }, [linkedMockId, loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // Phone back returns to the mock list before it leaves the Mocks tab.
  const inside = Boolean(active || preview || intro);
  useEffect(() => {
    if (!inside) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setActive(null);
      setPreview(null);
      setIntro(null);
      setError(null);
      void load();
      return true;
    });
    return () => sub.remove();
  }, [inside, load]);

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
      const started = await api<MockStart | MockResult>(`/mocks/${item.id}/start`, { method: "POST", body: "{}" }, token);
      if (isStart(started)) setActive(started);
      else setPreview(started);
      setIntro(null);
    } catch (err) {
      setError(errorText(lang, err, "mockOpenFailed"));
    } finally {
      setOpeningId(null);
    }
  }

  if (active) {
    return (
      <TestRunner
        token={token}
        start={active}
        onTestChange={onTestChange}
        onExit={(submitted) => {
          setActive(null);
          if (submitted) void load();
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
      <Text style={styles.heading}>{t("mockTests")}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {course.length + general.length === 0 ? (
        <Text style={styles.empty}>{t("noMocks")}</Text>
      ) : null}
      <Text style={styles.section}>{t("courseMocks")}</Text>
      {course.length === 0 ? <Text style={styles.empty}>{t("noCourseMocks")}</Text> : null}
      {course.map((item) => (
        <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => openMock(item)} />
      ))}
      {general.length > 0 ? (
        <>
          <Text style={styles.section}>{t("weeklyTest")}</Text>
          {general.map((item) => (
            <MockRow key={item.id} item={item} disabled={openingId === item.id} onOpen={() => openMock(item)} />
          ))}
        </>
      ) : null}
    </ScrollView>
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
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const neg = item.negMark ? `−${item.negMark}` : "0";
  const facts: Array<[string, string]> = [
    [String(item.questionCount), t("questions")],
    [t("metaMin", { n: item.minutes }), t("duration")],
    [neg, t("perWrong")],
  ];
  const rules = [t("ruleTimer"), t("ruleMarks", { neg }), t("ruleReview"), t("ruleOnce")];
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}>
      <View style={styles.introHead}>
        <Pressable accessibilityLabel={t("backToMocks")} onPress={onBack} style={styles.introBack}>
          <Icon name="chevL" size={18} />
        </Pressable>
        <Text style={styles.introTitle}>{item.title}</Text>
      </View>
      <View style={styles.cardCol}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {facts.map(([value, label]) => (
            <View key={label} style={styles.fact}>
              <Text style={styles.factValue}>{value}</Text>
              <Text style={styles.meta}>{label}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.section}>{t("instructions")}</Text>
        {rules.map((rule, index) => (
          <View key={rule} style={{ flexDirection: "row", gap: 8 }}>
            <Text style={styles.rule}>{index + 1}.</Text>
            <Text style={[styles.rule, { flex: 1 }]}>{rule}</Text>
          </View>
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable disabled={busy} onPress={onStart} style={[styles.introStart, busy ? { opacity: 0.6 } : null]}>
        <Text style={[styles.navText, { fontSize: 15 }]}>{busy ? t("opening") : t("startTest")}</Text>
      </Pressable>
    </ScrollView>
  );
}

function openLabel(item: MockListItem): I18nKey {
  if (item.attemptStatus === "submitted") return "result";
  if (item.phase === "not-open") return "lockedShort";
  if (item.phase === "closed") return "closed";
  return item.attemptStatus === "started" ? "resume" : "start";
}

function canOpenMock(item: MockListItem) {
  return item.attemptStatus === "submitted" || (item.phase === "open" && item.questionCount > 0);
}

function MockRow({ item, disabled, onOpen }: { item: MockListItem; disabled: boolean; onOpen: () => void }) {
  const { t } = useI18n();
  const tone = PHASE[item.phase];
  const canOpen = canOpenMock(item);
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Icon name="clip" size={18} color="#7A4FD6" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.meta}>
          {t("mockMeta", { min: item.minutes, q: item.questionCount, neg: item.negMark })}
        </Text>
        <Text style={[styles.phase, { color: tone.color }]}>{t(tone.label)}</Text>
      </View>
      <Pressable
        onPress={onOpen}
        disabled={!canOpen || disabled}
        style={[styles.startBtn, { backgroundColor: canOpen ? colors.blue : colors.line }]}
      >
        <Text style={[styles.startText, { color: canOpen ? colors.white : colors.mut2 }]}>
          {t(openLabel(item))}
        </Text>
      </Pressable>
    </View>
  );
}

function TestRunner({
  token,
  start,
  onTestChange,
  onExit,
}: {
  token: string;
  start: MockStart;
  onTestChange: (running: boolean) => void;
  onExit: (submitted: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [answers, setAnswers] = useState<Record<string, number | null>>(start.answers);
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(start.remainingSeconds);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MockResult | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useSecureScreen();

  // The timer callback outlives the render it was made in, so it reads answers from here.
  const latest = useRef(answers);
  latest.current = answers;
  const autoSubmitted = useRef(false);

  const running = result === null;
  useEffect(() => {
    onTestChange(running);
    return () => onTestChange(false);
  }, [running, onTestChange]);

  // Count down the seconds the server gave us. The phone clock can be wrong, so
  // it is only used to measure time passing, never compared with closesAt.
  useEffect(() => {
    const deadline = Date.now() + start.remainingSeconds * 1000;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !autoSubmitted.current) {
        autoSubmitted.current = true;
        void submitFinal();
      }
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
        { method: "POST", body: JSON.stringify({ answers: latest.current }) },
        token,
      );
      setResult(res);
    } catch (err) {
      setError(errorText(lang, err, "submitFailed"));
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
  const markedCount = Object.values(marked).filter(Boolean).length;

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
          <Text style={styles.meta}>{t("mockTest")} · {start.mock.title}</Text>
          <Text style={styles.heading}>
            {t("questionOf", { n: current + 1, total })}
          </Text>
        </View>
        <View style={[styles.timer, secondsLeft <= 60 ? styles.timerHot : null]}>
          <Text style={[styles.timerText, secondsLeft <= 60 ? { color: colors.white } : null]}>{mmss(secondsLeft)}</Text>
        </View>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${total ? ((current + 1) / total) * 100 : 0}%` }]} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {q ? (
        <View style={styles.cardCol}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={styles.markChip}>
              +1 · −{start.mock.negMark}
            </Text>
            <View style={{ flex: 1 }} />
            {q.difficulty ? <Text style={styles.meta}>{q.difficulty}</Text> : null}
          </View>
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
      <View style={styles.paletteHead}>
        <Text style={styles.section}>{t("palette")}</Text>
        <Text style={styles.meta}>
          {t("answeredMarked", { a: answered, m: markedCount })}
        </Text>
      </View>
      <View style={styles.palette}>
        {start.questions.map((item, index) => {
          const isCurrent = index === current;
          const isMarked = Boolean(marked[item.id]);
          const isAnswered = answers[item.id] !== null && answers[item.id] !== undefined;
          return (
            <Pressable
              key={item.id}
              onPress={() => setCurrent(index)}
              style={[
                styles.paletteCell,
                isCurrent ? styles.paletteCurrent : isMarked ? styles.paletteMarked : isAnswered ? styles.paletteAnswered : null,
              ]}
            >
              <Text
                style={[
                  styles.paletteText,
                  isCurrent ? { color: colors.white } : isMarked ? { color: colors.amberInk } : isAnswered ? { color: "#0A5C38" } : null,
                ]}
              >
                {index + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.navRow}>
        <Pressable
          onPress={() => q && setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
          style={styles.ghostBtn}
        >
          <Text style={styles.ghostText}>{q && marked[q.id] ? t("unmark") : t("markReview")}</Text>
        </Pressable>
        {current < total - 1 ? (
          <Pressable onPress={() => setCurrent((c) => Math.min(total - 1, c + 1))} style={[styles.navBtn, { flex: 1.1, backgroundColor: colors.violet }]}>
            <Text style={styles.navText}>{t("saveNext")}</Text>
          </Pressable>
        ) : (
          <Pressable disabled={busy} onPress={() => void submitFinal()} style={[styles.navBtn, { flex: 1.1, backgroundColor: colors.green }]}>
            <Text style={styles.navText}>{busy ? t("submitting") : t("submit")}</Text>
          </Pressable>
        )}
      </View>
      {current < total - 1 ? (
        <Pressable disabled={busy} onPress={() => void submitFinal()} style={{ alignSelf: "center", marginTop: 10 }}>
          <Text style={styles.ghostText}>{busy ? t("submitting") : t("submitTest")}</Text>
        </Pressable>
      ) : null}
      <Text style={styles.saveHint}>{t("autoSave")}</Text>
    </ScrollView>
  );
}

function ResultCard({ result, onBack }: { result: MockResult; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  useSecureScreen();
  const { t } = useI18n();
  const a = result.attempt;
  const total = a.questionCount ?? a.correct + a.wrong + (a.skipped ?? 0);
  const skipped = a.skipped ?? Math.max(0, total - a.correct - a.wrong);
  const negative = a.wrong * a.negMark;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 28 }}>
      <LinearGradient colors={["#EEF0FC", "#F4F8FD", "#EAF6EF"]} style={[styles.resultHero, { paddingTop: insets.top + 12 }]}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={styles.heading}>{t("mockResult")}</Text>
          <View style={{ flex: 1 }} />
          <Text style={styles.released}>{t("released")}</Text>
        </View>
        <Text style={styles.meta}>{a.mockTitle ?? t("mockTest")}</Text>
        <View style={styles.resultScoreRow}>
          <View>
            <Text style={styles.meta}>{t("yourScore")}</Text>
            <Text style={styles.score}>
              {a.score.toLocaleString("en-IN")}
              <Text style={styles.scoreDen}>/{total || "—"}</Text>
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.meta}>{t("rank")}</Text>
            <Text style={styles.rank}>
              {a.rank.toLocaleString("en-IN")} <Text style={styles.meta}>{t("ofTotal", { n: a.attemptsCount.toLocaleString("en-IN") })}</Text>
            </Text>
          </View>
        </View>
        <View style={styles.resultChips}>
          <Text style={styles.chipG}>{t("topPercent", { n: Math.max(1, 100 - a.percentile) })}</Text>
          {a.accuracy !== null ? <Text style={styles.chipB}>{t("accuracy", { n: a.accuracy })}</Text> : null}
          <Text style={styles.chipR}>{negative ? t("negative", { n: `−${negative}` }) : t("noNegative")}</Text>
        </View>
        <Text style={styles.meta}>
          {t("resultCounts", { c: a.correct, w: a.wrong, s: skipped })}
        </Text>
      </LinearGradient>
      <View style={styles.content}>
        {a.weakChapters && a.weakChapters.length > 0 ? (
          <View style={styles.weakCard}>
            <Text style={styles.weakTitle}>
              {a.weakChapters.length === 1 ? t("weakOne") : t("weakMany", { n: a.weakChapters.length })}
            </Text>
            <Text style={styles.weakBody}>{a.weakChapters.join(" · ")}</Text>
          </View>
        ) : null}
        {(a.review ?? []).slice(0, 5).map((item) => (
          <View key={item.questionId} style={styles.cardCol}>
            <Text style={styles.title}>{item.text}</Text>
            <Text style={styles.meta}>{t("correctIs", { text: item.correctText })}</Text>
            {item.explanation ? <Text style={styles.meta}>{item.explanation}</Text> : null}
          </View>
        ))}
        <Text style={styles.saveHint}>{t("resultsShared")}</Text>
        <Pressable onPress={onBack} style={[styles.navBtn, { marginTop: 12 }]}>
          <Text style={styles.navText}>{t("backToMocks")}</Text>
        </Pressable>
      </View>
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
    backgroundColor: colors.ink,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  timerHot: { backgroundColor: colors.red },
  timerText: { fontWeight: "800", fontSize: 15, color: colors.white, fontVariant: ["tabular-nums"] },
  progressTrack: { height: 4, borderRadius: 3, backgroundColor: colors.line2, marginBottom: 10, overflow: "hidden" },
  progressFill: { height: 4, backgroundColor: colors.violet },
  markChip: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.violet,
    backgroundColor: colors.violetL,
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  qText: { fontSize: 16, fontWeight: "700", color: colors.ink, lineHeight: 22 },
  paletteHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 },
  palette: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  paletteCell: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.line2,
    alignItems: "center",
    justifyContent: "center",
  },
  paletteCurrent: { backgroundColor: colors.ink, borderWidth: 2, borderColor: colors.blue },
  paletteMarked: { backgroundColor: colors.amberL },
  paletteAnswered: { backgroundColor: colors.greenL },
  paletteText: { fontSize: 12, fontWeight: "800", color: colors.mut },
  ghostBtn: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  ghostText: { color: colors.ink2, fontWeight: "800", fontSize: 13 },
  saveHint: { fontSize: 12, color: colors.mut, textAlign: "center", marginTop: 12, lineHeight: 17 },
  resultHero: { paddingHorizontal: 18, paddingBottom: 18 },
  released: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.violet,
    backgroundColor: colors.violetL,
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  resultScoreRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 12 },
  scoreDen: { fontSize: 16, color: colors.mut2, fontWeight: "700" },
  rank: { fontSize: 18, fontWeight: "800", color: colors.violet, marginTop: 4 },
  resultChips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10, marginBottom: 8 },
  chipG: { fontSize: 11, fontWeight: "800", color: "#0A5C38", backgroundColor: colors.greenL, overflow: "hidden", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  chipB: { fontSize: 11, fontWeight: "800", color: colors.blue, backgroundColor: colors.blueL, overflow: "hidden", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  chipR: { fontSize: 11, fontWeight: "800", color: colors.red, backgroundColor: colors.redL, overflow: "hidden", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  weakCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFF8EC",
    borderWidth: 1,
    borderColor: "#F7E0B4",
  },
  weakTitle: { fontSize: 13.5, fontWeight: "800", color: colors.amberInk },
  weakBody: { fontSize: 13, color: "#6B5124", marginTop: 6, lineHeight: 18 },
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
    alignItems: "center",
    justifyContent: "center",
  },
  introHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  introBack: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  introTitle: { flex: 1, fontSize: 18, fontWeight: "800", color: colors.ink },
  fact: { flex: 1, alignItems: "center", backgroundColor: "#EDF5FB", borderRadius: 12, paddingVertical: 12, paddingHorizontal: 4 },
  factValue: { fontSize: 16, fontWeight: "800", color: colors.ink },
  rule: { fontSize: 13.5, lineHeight: 21, color: colors.ink2 },
  introStart: {
    height: 48,
    marginTop: 16,
    borderRadius: 14,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  navText: { color: colors.white, fontWeight: "800", fontSize: 13 },
  score: { fontSize: 31, fontWeight: "800", color: colors.ink, letterSpacing: -0.6, marginTop: 2 },
});

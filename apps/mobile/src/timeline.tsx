import { colors, gradients } from "./tokens";
import { sampleIds } from "./types";
import type { MeResponse, MyCourses } from "./types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { api, rewriteLocalApiUrl } from "./api";
import type { StudentTab } from "./chrome";
import { Icon, type IconName } from "./icons";
import { PullRefresh, usePullRefresh } from "./refresh";
import { Text, TextInput } from "./type";
import { PromoCarousel, TrendingRow, type HomeContent } from "./home-extras";
import {
  courseTitle,
  dayNumber,
  errorText,
  fullDay,
  greetingKey,
  monthYear,
  serverText,
  shortDay,
  shortMonth,
  timelineMeta,
} from "./i18n";
import { useI18n } from "./i18n-context";

type Billing = {
  batchName?: string | null;
  next: { id: string; amount: number; dueDate: string; status: string } | null;
  instalments?: Array<{ id: string; amount: number; dueDate: string; status: string }>;
};

type StudentTimeline = {
  course: {
    id: string;
    name: string;
    nameAs?: string | null;
    batchName: string;
    teacherName: string;
    videoCount: number;
    completionPct: number;
  };
  courses: Array<{ id: string; name: string; nameAs?: string | null }>;
  items: Array<{
    id: string;
    refId?: string;
    type: "video" | "pdf" | "session" | "mock";
    title: string;
    meta: string;
    videoN?: number;
    locked?: boolean;
    lockReason?: string | null;
    progressPct?: number;
    done?: boolean;
    fileId?: string;
    durationS?: number;
    chapterCount?: number;
    questionCount?: number;
    minutes?: number;
    opensAt?: string | null;
    startsAt?: string | null;
  }>;
};

type AdminTimeline = {
  course: { name: string; batchName: string; videoCount: number; pdfCount: number; mockCount: number };
  items: Array<{ id: string; type: string; label: string; meta: string; status: string }>;
};

const KIND = {
  pdf: "#0E7490",
  mock: "#7A4FD6",
  session: "#C2410C",
} as const;

const KIND_ICON: Record<"pdf" | "mock" | "session", IconName> = {
  pdf: "file",
  mock: "clip",
  session: "live",
};

type GkChapter = {
  id: string;
  date: string;
  title: string;
  pdfId: string | null;
  pages: number;
  /** S08 · read state — how far this student has read, in pages. */
  tags?: string[];
  maxPage?: number;
  read?: boolean;
};

export type OpenNotes = { fileId: string; title: string; pages?: number };

function firstName(name: string | null) {
  return name?.trim().split(/\s+/)[0] || "Student";
}

function Ring({ value }: { value: number }) {
  const size = 58;
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.ring}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.line2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.blue}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - pct / 100)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={styles.ringText}>{pct}%</Text>
    </View>
  );
}

function Tile({
  icon,
  color,
  title,
  sub,
  onPress,
}: {
  icon: IconName;
  color: string;
  title: string;
  sub: string;
  onPress?: () => void;
}) {
  const body = (
    <>
      <View style={[styles.tileIcon, { backgroundColor: `${color}18` }]}>
        <Icon name={icon} size={19} color={color} />
      </View>
      <View>
        <Text style={styles.tileTitle}>{title}</Text>
        <Text style={styles.tileSub}>{sub}</Text>
      </View>
    </>
  );
  if (!onPress) return <View style={styles.tile}>{body}</View>;
  return (
    <Pressable style={styles.tile} onPress={onPress}>
      {body}
    </Pressable>
  );
}

export function StudentHome({
  token,
  me,
  onOpenNotes,
  onTab,
  onBatch,
  onOpenWatch,
  onOpenLink,
  onRefreshMe,
}: {
  token: string;
  me: MeResponse | null;
  onOpenNotes: (notes: OpenNotes) => void;
  onTab: (tab: StudentTab) => void;
  onBatch: () => void;
  onOpenWatch: (courseId: string, videoId: string) => void;
  onOpenLink: (link: string) => void;
  onRefreshMe?: () => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [home, setHome] = useState<HomeContent>({ promos: [], trending: [] });
  const [timeline, setTimeline] = useState<StudentTimeline | null>(null);
  const [billing, setBilling] = useState<Billing | null>(null);
  const [gk, setGk] = useState<GkChapter[]>([]);
  const [streak, setStreak] = useState(0);

  const load = useCallback(async () => {
    const [billingResult, gkResult, timelineResult, streakResult, homeResult] = await Promise.allSettled([
      api<Billing>("/me/billing", undefined, token),
      api<GkChapter[]>("/gk", undefined, token),
      api<MyCourses>("/me/courses", undefined, token).then((mine) =>
        mine.defaultCourseId
          ? api<StudentTimeline>(`/courses/${mine.defaultCourseId}/timeline`, undefined, token)
          : null,
      ),
      api<{ days: number }>("/me/streak", undefined, token),
      api<HomeContent>("/me/home", undefined, token),
    ]);
    if (homeResult.status === "fulfilled") setHome(homeResult.value);
    if (streakResult.status === "fulfilled") setStreak(streakResult.value.days);
    if (billingResult.status === "fulfilled") setBilling(billingResult.value);
    if (gkResult.status === "fulfilled") setGk(gkResult.value);
    if (timelineResult.status === "fulfilled") setTimeline(timelineResult.value);
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = useCallback(async () => {
    await load();
    if (onRefreshMe) await onRefreshMe();
  }, [load, onRefreshMe]);

  const { refreshing, onRefresh } = usePullRefresh(refresh);

  const continueItem =
    timeline?.items.find((item) => item.type === "video" && !item.locked && !item.done) ??
    timeline?.items.find((item) => item.type === "video" && !item.locked);
  const mocks = timeline?.items.filter((item) => item.type === "mock").length ?? 0;
  const today = gk[0];
  const stamp = today ? { d: dayNumber(today.date), m: shortMonth(lang, today.date).toUpperCase() } : null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.homeContent}
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
    >
      <LinearGradient colors={[...gradients.hero]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + 8 }]}>
        <View style={styles.bloomA} />
        <View style={styles.bloomB} />
        <View style={styles.heroRow}>
          <View style={styles.av}>
            <Text style={styles.avText}>{(firstName(me?.name ?? null)[0] ?? "S").toUpperCase()}</Text>
          </View>
          <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={styles.greet}>{t(greetingKey())}</Text>
            <Text style={styles.name}>{firstName(me?.name ?? null)}</Text>
          </View>
          <View style={styles.bell}>
            <Icon name="bell" size={19} color={colors.ink} />
          </View>
        </View>
        {timeline || streak > 0 ? (
          <View style={styles.heroChips}>
            {streak > 0 ? (
              <View style={[styles.batchChip, { backgroundColor: colors.greenL }]}>
                <Icon name="flame" size={12} color={colors.green} stroke={2.4} />
                <Text style={[styles.batchChipText, { color: "#0A5C38" }]}>{t("dayStreak", { n: streak })}</Text>
              </View>
            ) : null}
            {timeline ? (
              <View style={styles.batchChip}>
                <Icon name="layers" size={12} color={colors.blue} />
                <Text style={styles.batchChipText}>{timeline.course.batchName}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
        <Text style={styles.lbl}>{t("continueWhere")}</Text>
        {continueItem && timeline ? (
          <Pressable
            style={styles.continue}
            onPress={() => {
              if (continueItem.refId) onOpenWatch(timeline.course.id, continueItem.refId);
              else onBatch();
            }}
          >
            <LinearGradient colors={[...gradients.play]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.play}>
              <Icon name="play" size={17} color={colors.white} />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.meta}>
                {courseTitle(lang, timeline.course.name, timeline.course.nameAs)} ·{" "}
                {t("videoN", { n: continueItem.videoN ?? "" })}
              </Text>
              <Text style={styles.videoTitle}>{continueItem.title}</Text>
              <View style={styles.bar}>
                <View style={{ width: `${continueItem.progressPct ?? 0}%`, height: 5, backgroundColor: colors.blue }} />
              </View>
            </View>
            <Text style={styles.pct}>{continueItem.progressPct ?? 0}%</Text>
          </Pressable>
        ) : (
          <View style={styles.card}>
            <Text style={styles.meta}>
              {timeline ? t("upToDate") : t("noAccess")}
            </Text>
          </View>
        )}
      </LinearGradient>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        {billing?.next ? (
          <LinearGradient colors={[...gradients.pay]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.payCard}>
            <View style={styles.payIcon}>
              <Icon name="cal" size={17} color={colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.payTitle}>{t("nextInstalment")} ₹{billing.next.amount.toLocaleString("en-IN")}</Text>
              <Text style={styles.paySub}>{t("dueOn", { date: shortDay(lang, billing.next.dueDate) })} · {t("keepsAccess")}</Text>
            </View>
            <Pressable
              style={styles.payBtn}
              onPress={async () => {
                const link = await api<{ url: string }>(
                  "/me/billing/pay",
                  { method: "POST", body: JSON.stringify({ instalmentId: billing.next?.id }) },
                  token,
                );
                await Linking.openURL(rewriteLocalApiUrl(link.url));
              }}
            >
              <Text style={styles.payBtnText}>{t("pay")}</Text>
            </Pressable>
          </LinearGradient>
        ) : null}
        {home.promos.length > 0 ? (
          <View style={{ marginBottom: 14 }}>
            <Text style={[styles.secTitle, { marginBottom: 10 }]}>{t("startingSoon")}</Text>
            <PromoCarousel items={home.promos} onOpen={onOpenLink} />
          </View>
        ) : null}
        {home.trending.length > 0 ? (
          <View style={{ marginBottom: 14 }}>
            <Text style={[styles.secTitle, { marginBottom: 10 }]}>{t("trending")}</Text>
            <TrendingRow items={home.trending} onOpen={onOpenLink} />
          </View>
        ) : null}
        <View style={styles.tiles}>
          <Tile icon="book" color="#1A75BC" title={t("gkToday")} sub={t("gkNew", { n: gk.length })} onPress={() => onTab("gk")} />
          <Tile icon="clip" color="#7A4FD6" title={t("mockTests")} sub={t("onTimeline", { n: mocks })} onPress={() => onTab("mocks")} />
          <Tile
            icon="layers"
            color="#C2410C"
            title={t("myBatch")}
            sub={t(timeline?.courses.length === 1 ? "courseOne" : "courseMany", { n: timeline?.courses.length ?? 0 })}
            onPress={onBatch}
          />
          <Tile icon="help" color="#15924A" title={t("myDoubts")} sub={t("doubtsSoon")} />
        </View>
        <View style={styles.caHead}>
          <Text style={styles.secTitle}>{t("todayCa")}</Text>
          <Pressable onPress={() => onTab("gk")}>
            <Text style={styles.openBook}>{t("openBook")}</Text>
          </Pressable>
        </View>
        {today && stamp ? (
          <Pressable
            style={styles.caCard}
            onPress={() => {
              if (today.pdfId) onOpenNotes({ fileId: today.pdfId, title: today.title, pages: today.pages });
            }}
          >
            <View style={{ width: 46, alignItems: "center" }}>
              <Text style={styles.caDay}>{stamp.d}</Text>
              <Text style={styles.metaBold}>{stamp.m}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.newChip}>{t("isNew")}</Text>
              <Text style={styles.otherTitle}>{today.title}</Text>
              <Text style={styles.meta}>{t("pagesCount", { n: today.pages })}</Text>
            </View>
          </Pressable>
        ) : (
          <View style={styles.card}>
            <Text style={styles.meta}>{t("noCa")}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

export function StudentBatch({
  token,
  linkedCourseId,
  onOpenNotes,
  onOpenWatch,
  onOpenMocks,
  onBack,
}: {
  token: string;
  /** The course named by a link. Without one, the student's own course opens. */
  linkedCourseId?: string;
  onOpenNotes: (notes: OpenNotes) => void;
  onOpenWatch: (courseId: string, videoId: string) => void;
  onOpenMocks: (mockId?: string) => void;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [mine, setMine] = useState<MyCourses | null>(null);
  const [picked, setPicked] = useState<string | null>(linkedCourseId ?? null);
  const courseId = picked ?? mine?.defaultCourseId ?? null;
  const [timeline, setTimeline] = useState<StudentTimeline | null>(null);
  const [error, setError] = useState<unknown>(null);
  /** The course on screen now, so a slow reply for the last one is dropped. */
  const wanted = useRef(courseId);
  wanted.current = courseId;

  const loadCourses = useCallback(async () => {
    try {
      setMine(await api<MyCourses>("/me/courses", undefined, token));
    } catch (err: unknown) {
      setError(err);
    }
  }, [token]);

  const loadTimeline = useCallback(async () => {
    if (!courseId) return;
    try {
      const next = await api<StudentTimeline>(`/courses/${courseId}/timeline`, undefined, token);
      if (wanted.current !== courseId) return;
      setTimeline(next);
      setError(null);
    } catch (err: unknown) {
      if (wanted.current === courseId) setError(err);
    }
  }, [courseId, token]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    setTimeline(null);
    setError(null);
    void loadTimeline();
  }, [loadTimeline]);

  const load = useCallback(async () => {
    await Promise.all([loadCourses(), loadTimeline()]);
  }, [loadCourses, loadTimeline]);

  const { refreshing, onRefresh } = usePullRefresh(load);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
    >
      <Pressable onPress={onBack} style={styles.backRow}>
        <Icon name="chevL" size={18} color={colors.blue} />
        <Text style={styles.back}>{t("navHome")}</Text>
      </Pressable>
      <Text style={styles.heading}>{t("myBatch")}</Text>
      {error ? <Text style={styles.error}>{errorText(lang, error, "noAccess")}</Text> : null}
      {mine && !courseId ? (
        <View style={styles.card}>
          <Text style={[styles.meta, { flex: 1 }]}>{t("noCourse")}</Text>
        </View>
      ) : null}
      {mine && mine.courses.length > 0 ? (
        <View style={styles.tabs}>
          {mine.courses.map((course) => (
            <Pressable
              key={course.id}
              onPress={() => setPicked(course.id)}
              style={[styles.chip, course.id === courseId ? styles.chipOn : styles.chipOff]}
            >
              <Text style={course.id === courseId ? styles.chipOnText : styles.chipOffText}>
                {courseTitle(lang, course.name, course.nameAs)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {timeline ? (
        <>
          <View style={styles.card}>
            <Ring value={timeline.course.completionPct} />
            <View style={{ flex: 1 }}>
              <Text style={styles.batch}>{timeline.course.batchName}</Text>
              <Text style={styles.course}>{courseTitle(lang, timeline.course.name, timeline.course.nameAs)}</Text>
              <Text style={styles.meta}>
                {timeline.course.teacherName} · {t("videosCount", { n: timeline.course.videoCount })}
              </Text>
            </View>
          </View>
          <View style={[styles.railWrap, { marginTop: 12 }]}>
            <View style={styles.rail} />
            {timeline.items.map((item) => {
              if (item.type === "video") {
                const locked = Boolean(item.locked);
                const done = Boolean(item.done);
                return (
                  <View key={item.id} style={styles.videoRow}>
                    <View style={[styles.node, { backgroundColor: locked ? colors.line2 : done ? colors.green : colors.blue }]}>
                      {done ? (
                        <Icon name="check" size={13} color={colors.white} stroke={3} />
                      ) : locked ? (
                        <Icon name="lock" size={11} color={colors.mut2} />
                      ) : (
                        <Text style={styles.nodeText}>{String(item.videoN ?? "")}</Text>
                      )}
                    </View>
                    <Pressable
                      disabled={locked || !item.refId}
                      onPress={() => {
                        if (!locked && item.refId) onOpenWatch(timeline.course.id, item.refId);
                      }}
                      style={[styles.videoCard, locked ? { opacity: 0.62 } : null]}
                    >
                      <Text style={styles.eyebrow}>
                        {t("videoN", { n: item.videoN ?? "" }).toUpperCase()} · {timelineMeta(lang, item)}
                      </Text>
                      <Text style={styles.batchVideoTitle}>{item.title}</Text>
                      {locked ? (
                        <Text style={styles.lock}>{item.lockReason ? serverText(lang, item.lockReason) : t("locked")}</Text>
                      ) : (
                        <View style={styles.progressRow}>
                          <View style={styles.bar}>
                            <View
                              style={{
                                width: `${item.progressPct ?? 0}%`,
                                height: 6,
                                backgroundColor: done ? colors.green : colors.blue,
                              }}
                            />
                          </View>
                          <Text style={styles.meta}>{item.progressPct ?? 0}%</Text>
                        </View>
                      )}
                    </Pressable>
                  </View>
                );
              }
              const color = KIND[item.type];
              return (
                <Pressable
                  key={item.id}
                  style={styles.otherRow}
                  onPress={() => {
                    if (item.type === "pdf" && item.fileId) onOpenNotes({ fileId: item.fileId, title: item.title });
                    if (item.type === "mock") onOpenMocks(item.refId);
                  }}
                >
                  <View style={[styles.dot, { borderColor: color, borderRadius: item.type === "mock" ? 4 : 8 }]} />
                  <View style={[styles.slab, { backgroundColor: `${color}14`, borderColor: `${color}55` }]}>
                    <Icon name={KIND_ICON[item.type]} size={17} color={color} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.otherTitle}>{item.title}</Text>
                      <Text style={styles.meta}>{timelineMeta(lang, item)}</Text>
                    </View>
                    <Icon name="chevR" size={16} color={colors.mut2} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

export function StudentGk({ token, onOpenNotes }: { token: string; onOpenNotes: (notes: OpenNotes) => void }) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [gk, setGk] = useState<GkChapter[]>([]);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [marking, setMarking] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setGk(await api<GkChapter[]>("/gk", undefined, token));
    } catch {
      // Keep the chapters already on screen if a refresh fails.
    }
  }, [token]);
  useEffect(() => {
    void load();
  }, [load]);
  const { refreshing, onRefresh } = usePullRefresh(load);
  const pages = gk.reduce((sum, chapter) => sum + chapter.pages, 0);

  // S08 · search + tag filter over the published list; Month → Day, newest first.
  const allTags = useMemo(() => {
    const seen = new Set<string>();
    for (const chapter of gk) for (const name of chapter.tags ?? []) seen.add(name);
    return [...seen];
  }, [gk]);
  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return gk.filter((chapter) => {
      if (tag && !chapter.tags?.includes(tag)) return false;
      if (needle) {
        const hay = `${chapter.title} ${(chapter.tags ?? []).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [gk, q, tag]);
  const byMonth = useMemo(() => {
    const groups = new Map<string, GkChapter[]>();
    for (const chapter of visible) {
      const label = monthYear(lang, chapter.date);
      const list = groups.get(label);
      if (list) list.push(chapter);
      else groups.set(label, [chapter]);
    }
    return [...groups.entries()];
  }, [visible, lang]);

  async function markRead(chapter: GkChapter) {
    setMarking(chapter.id);
    try {
      await api(`/gk/${chapter.id}/pages`, { method: "POST", body: JSON.stringify({ page: chapter.pages }) }, token);
      await load();
    } finally {
      setMarking(null);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
    >
      <Text style={styles.heading}>{t("navGk")}</Text>
      <LinearGradient colors={[...gradients.gk]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gkHero}>
        <View style={styles.gkBook} />
        <View style={{ flex: 1 }}>
          <Text style={styles.gkHeroTitle}>{t("caBook")}</Text>
          <Text style={styles.gkHeroSub}>
            {t(gk.length === 1 ? "chapterOne" : "chapterMany", { n: gk.length })} · {t("pagesCount", { n: pages })} ·{" "}
            {t("newEveryMorning")}
          </Text>
        </View>
      </LinearGradient>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={t("searchGk")}
        placeholderTextColor={colors.mut2}
        style={styles.gkSearch}
      />
      {allTags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={styles.gkTags}
        >
          {allTags.map((name) => (
            <Pressable
              key={name}
              onPress={() => setTag(tag === name ? "" : name)}
              style={[styles.gkTagChip, tag === name ? styles.gkTagOn : null]}
            >
              <Text style={[styles.gkTagText, tag === name ? styles.gkTagTextOn : null]}>{name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      {gk.length > 0 && visible.length === 0 ? (
        <Text style={[styles.meta, { textAlign: "center", paddingVertical: 14 }]}>{t("noMatch")}</Text>
      ) : null}
      {byMonth.map(([month, chapters]) => (
        <View key={month}>
          <Text style={styles.gkMonthLabel}>{month}</Text>
          {chapters.map((chapter) => {
            const stamp = { d: dayNumber(chapter.date), m: shortMonth(lang, chapter.date).toUpperCase() };
            const isRead = Boolean(chapter.read);
            const pct = chapter.pages > 0 ? Math.min(100, Math.round(((chapter.maxPage ?? 0) / chapter.pages) * 100)) : 0;
            return (
              <View key={chapter.id} style={styles.caCard}>
                <View style={[styles.gkDate, { borderRightWidth: 0, paddingVertical: 14 }]}>
                  <Text style={[styles.caDay, isRead ? { opacity: 0.45 } : null]}>{isRead ? "✓" : stamp.d}</Text>
                  <Text style={styles.metaBold}>{stamp.m}</Text>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Pressable
                    onPress={() => {
                      if (chapter.pdfId) onOpenNotes({ fileId: chapter.pdfId, title: chapter.title, pages: chapter.pages });
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Text style={[styles.otherTitle, { flex: 1, color: isRead ? colors.mut : colors.ink }]}>
                        {chapter.title}
                      </Text>
                      <Icon name="chevR" size={16} color={colors.mut2} />
                    </View>
                    <Text style={styles.meta}>
                      {t("pagesCount", { n: chapter.pages })}
                      {chapter.tags?.length ? ` · ${chapter.tags.join(" · ")}` : ""} · {t("numberPrinted")}
                    </Text>
                    <View style={styles.gkReadBar}>
                      <View
                        style={[
                          styles.gkReadFill,
                          { width: `${isRead ? 100 : pct}%`, backgroundColor: isRead ? colors.green : colors.blue },
                        ]}
                      />
                    </View>
                  </Pressable>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <Text style={styles.meta}>{isRead ? t("read") : t("percentRead", { n: pct })}</Text>
                    {!isRead ? (
                      <Pressable
                        onPress={() => void markRead(chapter)}
                        disabled={marking === chapter.id}
                        style={styles.gkMarkBtn}
                      >
                        <Text style={styles.gkMarkText}>{marking === chapter.id ? "…" : t("markRead")}</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

export function StudentYou({
  token,
  me,
  onSignOut,
  onRefreshMe,
}: {
  token: string;
  me: MeResponse | null;
  onSignOut: () => Promise<void>;
  onRefreshMe?: () => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const [billing, setBilling] = useState<Billing | null>(null);
  const [history, setHistory] = useState<Array<{ attemptId: string; title: string; score: number; percent: number | null; rank: number | null }>>([]);
  const [until, setUntil] = useState<string | null>(null);
  const { lang, setLang, t } = useI18n();
  const load = useCallback(async () => {
    try {
      setBilling(await api<Billing>("/me/billing", undefined, token));
    } catch {
      // Keep the billing card already on screen if a refresh fails.
    }
    try {
      setHistory(await api("/mocks/history", undefined, token));
    } catch {
      setHistory([]);
    }
    try {
      const page = await api<{ data: Array<{ until: string; revokedAt: string | null }> }>("/me/grants", undefined, token);
      const live = page.data.find((row) => !row.revokedAt && new Date(row.until) >= new Date());
      setUntil(live?.until ?? null);
    } catch {
      // Keep the access card already on screen if a refresh fails.
    }
  }, [token]);
  useEffect(() => {
    void load();
  }, [load]);
  const refresh = useCallback(async () => {
    await load();
    if (onRefreshMe) await onRefreshMe();
  }, [load, onRefreshMe]);
  const { refreshing, onRefresh } = usePullRefresh(refresh);
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
    >
      <View style={styles.youHead}>
        <Text style={styles.heading}>{t("navYou")}</Text>
        <Pressable accessibilityLabel={t("logout")} style={styles.iconBtn} onPress={() => void onSignOut()}>
          <Icon name="logout" size={17} color={colors.ink} />
        </Pressable>
      </View>
      <View style={styles.card}>
        <View style={styles.avLg}>
          <Text style={styles.avLgText}>{(firstName(me?.name ?? null)[0] ?? "S").toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.profileName}>{me?.name ?? firstName(me?.name ?? null)}</Text>
          <Text style={styles.meta}>{me?.phone}</Text>
        </View>
        <View style={styles.planChip}>
          <Text style={styles.planChipText}>{me?.plan === "paid" ? t("paid") : t("free")}</Text>
        </View>
      </View>
      <Text style={[styles.lbl, { marginTop: 18 }]}>{t("results")}</Text>
      <View style={[styles.card, { flexDirection: "column", alignItems: "stretch" }]}>
        {history.length === 0 ? (
          <Text style={styles.meta}>{t("noResults")}</Text>
        ) : (
          <>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10, height: 120 }}>
              {history.map((row, index) => {
                const pct = row.percent ?? 0;
                return (
                  <View key={row.attemptId} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", height: "100%", gap: 4 }}>
                    <Text style={{ fontSize: 12, fontWeight: "800", color: colors.ink }}>{row.percent != null ? `${row.percent}%` : row.score}</Text>
                    <View
                      style={{
                        width: "100%",
                        maxWidth: 46,
                        height: Math.max(8, (Math.max(pct, 4) / 100) * 72),
                        backgroundColor: index === history.length - 1 ? colors.blue : colors.blueL,
                        borderRadius: 8,
                      }}
                    />
                    <Text style={[styles.meta, { textAlign: "center" }]} numberOfLines={2}>
                      {row.title}
                    </Text>
                  </View>
                );
              })}
            </View>
            {history[history.length - 1]?.rank != null ? (
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line2 }}>
                <Text style={styles.meta}>{t("latestRank")}</Text>
                <Text style={styles.otherTitle}>#{history[history.length - 1].rank}</Text>
              </View>
            ) : null}
          </>
        )}
      </View>
      <Text style={[styles.lbl, { marginTop: 18 }]}>{t("access")}</Text>
      <View style={[styles.card, { flexDirection: "column", alignItems: "stretch" }]}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={styles.otherTitle}>{billing?.batchName ?? (me?.plan === "paid" ? t("paid") : t("free"))}</Text>
          {until ? (
            <View style={styles.planChip}>
              <Text style={styles.planChipText}>
                {Math.max(
                  0,
                  Math.round(
                    (new Date(`${new Date(until).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}T00:00:00+05:30`).getTime() -
                      new Date(`${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}T00:00:00+05:30`).getTime()) /
                      86400000,
                  ),
                )}{" "}
                {t("daysLeft")}
              </Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.meta}>
          {until
            ? `${t("accessUntil")} ${fullDay(lang, until)}`
            : t("noGrant")}
        </Text>
      </View>
      <Text style={[styles.lbl, { marginTop: 18 }]}>{t("instalments")}</Text>
      <View style={[styles.card, { flexDirection: "column", alignItems: "stretch", paddingVertical: 4 }]}>
        {(billing?.instalments ?? []).length === 0 ? (
          <Text style={[styles.meta, { paddingVertical: 10 }]}>{t("noInstalments")}</Text>
        ) : (
          (billing?.instalments ?? []).map((row, index) => (
            <View
              key={row.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 12,
                borderTopWidth: index ? 1 : 0,
                borderTopColor: colors.line2,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.otherTitle}>₹{row.amount.toLocaleString("en-IN")}</Text>
                <Text style={styles.meta}>
                  {t("instalmentN", { n: index + 1 })} · {shortDay(lang, row.dueDate)}
                </Text>
              </View>
              {row.status === "paid" ? (
                <Text style={{ color: colors.green, fontWeight: "800", fontSize: 12 }}>{t("paid")}</Text>
              ) : (
                <Pressable
                  style={styles.payBtn}
                  onPress={async () => {
                    const link = await api<{ url: string }>(
                      "/me/billing/pay",
                      { method: "POST", body: JSON.stringify({ instalmentId: row.id }) },
                      token,
                    );
                    await Linking.openURL(rewriteLocalApiUrl(link.url));
                  }}
                >
                  <Text style={styles.payBtnText}>{t("payNow")}</Text>
                </Pressable>
              )}
            </View>
          ))
        )}
      </View>
      <View style={[styles.card, { marginTop: 12, flexDirection: "column", alignItems: "stretch" }]}>
        <Text style={styles.otherTitle}>{t("language")}</Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
          {(["en", "as"] as const).map((next) => (
            <Pressable
              key={next}
              onPress={() => {
                setLang(next);
                void api("/me", { method: "PATCH", body: JSON.stringify({ lang: next }) }, token)
                  .then(() => onRefreshMe?.())
                  .catch(() => undefined);
              }}
              style={[styles.planChip, lang === next ? null : { backgroundColor: colors.line2 }]}
            >
              <Text style={[styles.planChipText, lang === next ? null : { color: colors.mut }]}>
                {t(next === "en" ? "english" : "assamese")}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable style={styles.logoutBtn} onPress={() => void onSignOut()}>
        <Text style={styles.logoutBtnText}>{t("logout")}</Text>
      </Pressable>
    </ScrollView>
  );
}

type AuditPage = {
  data: Array<{
    id: string;
    action: string;
    target: string;
    at: string;
    actor: { name: string | null; phone: string };
  }>;
};

type StaffPage = {
  data: Array<{ id: string; phone: string; name: string | null; role: string }>;
};

type ScheduleRow = {
  id: string;
  type: "class" | "session";
  title: string;
  startsAt: string;
  teacherName: string | null;
  topics: string[];
};

type PaidPage = {
  data: Array<{
    id: string;
    name: string | null;
    phone: string;
    plan: string;
    outstanding: number;
    accessDaysLeft: number | null;
    loginDays30: number;
  }>;
};

type Dashboard = {
  collectedToday: number;
  newPaidThisWeek: number;
  paidStudents: number;
  outstanding: number;
};

export function AdminTimelineCompanion({ token, onSignOut }: { token: string; onSignOut: () => Promise<void> }) {
  const insets = useSafeAreaInsets();
  const [timeline, setTimeline] = useState<AdminTimeline | null>(null);
  const [audit, setAudit] = useState<AuditPage["data"]>([]);
  const [staff, setStaff] = useState<StaffPage["data"]>([]);
  const [schedule, setSchedule] = useState<ScheduleRow[]>([]);
  const [paid, setPaid] = useState<PaidPage["data"]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [timelineResult, auditResult, staffResult, scheduleResult, paidResult, dashboardResult] = await Promise.allSettled([
      api<AdminTimeline>(`/admin/courses/${sampleIds.courseId}/timeline`, undefined, token),
      api<AuditPage>("/admin/audit?pageSize=12", undefined, token),
      api<StaffPage>("/admin/staff?pageSize=20", undefined, token),
      api<ScheduleRow[]>("/admin/schedule", undefined, token),
      api<PaidPage>("/admin/students?pageSize=20", undefined, token),
      api<Dashboard>("/admin/dashboard", undefined, token),
    ]);
    if (timelineResult.status === "fulfilled") {
      setTimeline(timelineResult.value);
      setError(null);
    } else {
      setError(timelineResult.reason instanceof Error ? timelineResult.reason.message : "Could not load");
    }
    if (auditResult.status === "fulfilled") setAudit(auditResult.value.data);
    if (staffResult.status === "fulfilled") setStaff(staffResult.value.data);
    if (scheduleResult.status === "fulfilled") setSchedule(scheduleResult.value);
    if (paidResult.status === "fulfilled") setPaid(paidResult.value.data);
    if (dashboardResult.status === "fulfilled") setDashboard(dashboardResult.value);
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const { refreshing, onRefresh } = usePullRefresh(load);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 32, flexGrow: 1 }}
      alwaysBounceVertical
      overScrollMode="always"
      refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
    >
      <View style={[styles.adminHero, { paddingTop: insets.top + 12 }]}>
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.adminKicker}>Admin companion</Text>
            <Text style={styles.adminTitle}>Today at Scordemy</Text>
          </View>
          <Pressable onPress={() => void onSignOut()}>
            <Text style={styles.adminLogout}>Log out</Text>
          </Pressable>
        </View>
        <View style={styles.adminKpis}>
          <View style={styles.adminKpi}>
            <Text style={styles.adminKpiVal}>₹{(dashboard?.collectedToday ?? 0).toLocaleString("en-IN")}</Text>
            <Text style={styles.adminKpiLb}>Collected today</Text>
          </View>
          <View style={styles.adminKpi}>
            <Text style={styles.adminKpiVal}>{dashboard?.newPaidThisWeek ?? 0}</Text>
            <Text style={styles.adminKpiLb}>New paid this week</Text>
          </View>
          <View style={styles.adminKpi}>
            <Text style={styles.adminKpiVal}>{dashboard?.paidStudents ?? 0}</Text>
            <Text style={styles.adminKpiLb}>Paid students</Text>
          </View>
          <View style={styles.adminKpi}>
            <Text style={styles.adminKpiVal}>₹{(dashboard?.outstanding ?? 0).toLocaleString("en-IN")}</Text>
            <Text style={styles.adminKpiLb}>Outstanding</Text>
          </View>
        </View>
      </View>
      <View style={{ padding: 16 }}>
        <Text style={styles.heading}>{timeline ? `${timeline.course.name} · Timeline` : "Timeline"}</Text>
        <Text style={styles.meta}>Read-only. New items stay on the web console.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {timeline?.items.map((item) => (
          <View key={item.id} style={styles.adminRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.otherTitle}>{item.label}</Text>
              <Text style={styles.meta}>{item.meta}</Text>
            </View>
            <Text style={styles.status}>{item.status}</Text>
          </View>
        ))}
        <Text style={[styles.heading, { marginTop: 18 }]}>Paid students</Text>
        {paid.map((row) => (
          <View key={row.id} style={styles.adminRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.otherTitle}>{row.name ?? row.phone}</Text>
              <Text style={styles.meta}>
                {row.plan} · ₹{row.outstanding.toLocaleString("en-IN")} outstanding ·{" "}
                {row.accessDaysLeft == null ? "no live grant" : `${row.accessDaysLeft}d left`} · {row.loginDays30}/30 login days
              </Text>
            </View>
          </View>
        ))}
        <Text style={[styles.heading, { marginTop: 18 }]}>Schedule</Text>
        {schedule.map((row) => (
          <View key={row.id} style={styles.adminRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.otherTitle}>{row.title}</Text>
              <Text style={styles.meta}>
                {row.type === "session" ? "Doubt session" : "Class"} · {row.teacherName ?? "Teacher"} ·{" "}
                {new Date(row.startsAt).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}
              </Text>
            </View>
          </View>
        ))}
        <Text style={[styles.heading, { marginTop: 18 }]}>Staff</Text>
        {staff.map((row) => (
          <View key={row.id} style={styles.adminRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.otherTitle}>{row.name ?? row.phone}</Text>
              <Text style={styles.meta}>{row.phone}</Text>
            </View>
            <Text style={styles.status}>{row.role}</Text>
          </View>
        ))}
        <Text style={[styles.heading, { marginTop: 18 }]}>Audit log</Text>
        {audit.map((row) => (
          <View key={row.id} style={styles.adminRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.otherTitle}>{row.action}</Text>
              <Text style={styles.meta}>
                {row.actor.name ?? row.actor.phone} · {new Date(row.at).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}
              </Text>
            </View>
          </View>
        ))}
        <Text style={[styles.meta, { marginTop: 14 }]}>The full admin console is built for the web.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "transparent" },
  homeContent: { paddingBottom: 20, flexGrow: 1 },
  content: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    overflow: "hidden",
  },
  bloomA: {
    position: "absolute",
    right: -46,
    top: -70,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(123,222,175,0.42)",
  },
  bloomB: {
    position: "absolute",
    right: 60,
    top: -24,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(168,232,205,0.45)",
  },
  heroRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  av: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  avText: { color: colors.white, fontWeight: "800", fontSize: 16 },
  avLg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  avLgText: { color: colors.white, fontWeight: "800", fontSize: 18 },
  greet: { fontSize: 12.5, fontWeight: "600", color: colors.mut },
  name: { fontSize: 19, fontWeight: "800", color: colors.ink, letterSpacing: -0.2 },
  profileName: { fontSize: 17, fontWeight: "800", color: colors.ink },
  bell: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1756A0",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  heroChips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 16 },
  batchChip: {
    backgroundColor: colors.blueL,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingLeft: 8,
    height: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  batchChipText: { color: "#17457F", fontSize: 12.5, fontWeight: "700" },
  lbl: {
    fontSize: 11.5,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    color: "#3C5776",
    fontWeight: "800",
    marginBottom: 9,
  },
  continue: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 18,
    padding: 11,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    shadowColor: "#1756A0",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  play: {
    width: 78,
    height: 56,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  pct: {
    fontSize: 12.5,
    fontWeight: "800",
    color: colors.blue,
    backgroundColor: colors.blueL,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 14,
    minHeight: 112,
    gap: 10,
    justifyContent: "space-between",
    shadowColor: "#1756A0",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  tileIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  tileTitle: { fontSize: 14, fontWeight: "700", color: colors.ink, lineHeight: 18 },
  tileSub: { fontSize: 11.5, color: colors.mut, marginTop: 3 },
  caHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 20, marginBottom: 10 },
  secTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  openBook: { fontSize: 13, fontWeight: "600", color: colors.blue },
  caCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    marginBottom: 10,
    shadowColor: "#1756A0",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  caDay: { fontSize: 22, fontWeight: "800", color: colors.ink, lineHeight: 24 },
  newChip: {
    alignSelf: "flex-start",
    backgroundColor: colors.blueL,
    color: colors.blue,
    fontSize: 10.5,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: "hidden",
  },
  heading: { fontSize: 20, fontWeight: "800", color: colors.ink, letterSpacing: -0.2 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 2, marginBottom: 8 },
  back: { color: colors.blue, fontWeight: "700", fontSize: 14 },
  payCard: {
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#CDEBDC",
    backgroundColor: "#EAF8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  payIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#CFEBDC",
    alignItems: "center",
    justifyContent: "center",
  },
  payTitle: { fontSize: 13.5, fontWeight: "800", color: "#0B4A2E" },
  paySub: { fontSize: 11.5, color: "#3E6B57", marginTop: 2 },
  payBtn: {
    height: 32,
    paddingHorizontal: 13,
    borderRadius: 10,
    backgroundColor: colors.green,
    justifyContent: "center",
  },
  payBtnText: { color: colors.white, fontWeight: "800", fontSize: 12.5 },
  logoutBtn: {
    marginTop: 16,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutBtnText: { color: colors.white, fontWeight: "700", fontSize: 14.5 },
  error: { color: colors.red, marginTop: 8, fontSize: 13 },
  card: {
    marginTop: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    shadowColor: "#1756A0",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  ring: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
  },
  ringText: { fontSize: 12, fontWeight: "800", color: colors.ink },
  batch: { fontSize: 11.5, fontWeight: "700", color: colors.mut },
  course: { fontSize: 17, fontWeight: "800", color: colors.ink, marginVertical: 2 },
  meta: { fontSize: 12.5, color: colors.mut, lineHeight: 17 },
  metaBold: { fontSize: 11.5, color: colors.mut, fontWeight: "700" },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12, marginBottom: 12 },
  chip: { height: 34, borderRadius: 999, paddingHorizontal: 14, justifyContent: "center" },
  chipOn: { backgroundColor: colors.blue },
  chipOff: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  chipOnText: { color: colors.white, fontSize: 13, fontWeight: "600" },
  chipOffText: { color: colors.ink2, fontSize: 13, fontWeight: "600" },
  railWrap: { position: "relative", paddingLeft: 28 },
  rail: { position: "absolute", left: 11, top: 10, bottom: 10, width: 2, backgroundColor: colors.line },
  videoRow: { position: "relative", marginBottom: 10 },
  node: {
    position: "absolute",
    left: -28,
    top: 16,
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  nodeText: { color: colors.white, fontSize: 11, fontWeight: "800" },
  videoCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: 14,
  },
  eyebrow: { fontSize: 11.5, fontWeight: "700", color: colors.mut, letterSpacing: 0.3 },
  videoTitle: { fontSize: 14.5, fontWeight: "800", color: colors.ink, marginTop: 2, marginBottom: 8 },
  batchVideoTitle: { fontSize: 15, fontWeight: "700", color: colors.ink, marginTop: 4, marginBottom: 10 },
  lock: { fontSize: 12.5, color: colors.mut, fontWeight: "700" },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  bar: { flex: 1, height: 6, backgroundColor: colors.line2, borderRadius: 99, overflow: "hidden" },
  otherRow: { position: "relative", marginBottom: 10 },
  dot: {
    position: "absolute",
    left: -24,
    top: 12,
    width: 16,
    height: 16,
    backgroundColor: colors.white,
    borderWidth: 2.5,
  },
  slab: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  otherTitle: { fontSize: 14, fontWeight: "700", color: colors.ink },
  gkHero: {
    marginTop: 12,
    marginBottom: 14,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    overflow: "hidden",
  },
  gkBook: {
    width: 54,
    height: 68,
    borderRadius: 8,
    backgroundColor: "#3C9EF3",
    borderLeftWidth: 8,
    borderLeftColor: "#1466B8",
  },
  gkHeroTitle: { color: colors.white, fontWeight: "800", fontSize: 16 },
  gkHeroSub: { color: "rgba(255,255,255,0.82)", fontSize: 12.5, marginTop: 4 },
  gkDate: {
    width: 44,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: colors.line,
    paddingRight: 10,
  },
  gkSearch: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  gkTags: { flexDirection: "row", gap: 6, marginBottom: 8, paddingBottom: 4 },
  gkTagChip: {
    height: 26,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    justifyContent: "center",
  },
  gkTagOn: { borderColor: colors.blue, backgroundColor: colors.blueL },
  gkTagText: { fontSize: 12, fontWeight: "700", color: colors.mut2 },
  gkTagTextOn: { color: colors.blue },
  gkMonthLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    color: colors.mut,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginTop: 14,
    marginBottom: 8,
  },
  gkReadBar: { height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: "hidden" },
  gkReadFill: { height: 4, borderRadius: 2 },
  gkMarkBtn: {
    height: 24,
    borderRadius: 9,
    backgroundColor: colors.blueL,
    paddingHorizontal: 10,
    justifyContent: "center",
  },
  gkMarkText: { fontSize: 11.5, fontWeight: "800", color: colors.blue },
  youHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  planChip: {
    backgroundColor: colors.greenL,
    borderRadius: 999,
    paddingHorizontal: 10,
    height: 24,
    justifyContent: "center",
  },
  planChipText: { color: colors.green, fontWeight: "700", fontSize: 11.5 },
  adminHero: { backgroundColor: "#0E3A6E", paddingHorizontal: 18, paddingBottom: 20 },
  adminKicker: { color: "rgba(255,255,255,0.7)", fontSize: 12.5 },
  adminTitle: { color: colors.white, fontSize: 20, fontWeight: "800", marginTop: 2 },
  adminLogout: { color: colors.white, fontWeight: "700", fontSize: 14 },
  adminKpis: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  adminKpi: { width: "48%", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 12, padding: 12 },
  adminKpiVal: { color: colors.white, fontWeight: "800", fontSize: 20 },
  adminKpiLb: { color: "rgba(255,255,255,0.7)", fontSize: 12.5, marginTop: 2 },
  adminRow: {
    marginTop: 8,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  status: { fontSize: 12, fontWeight: "800", color: colors.blue },
});

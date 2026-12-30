import { colors } from "./tokens";
import { api, apiBase } from "./api";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type Ref } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView as RNWebView } from "react-native-webview";
import { courseTitle, errorText } from "./i18n";
import { useI18n } from "./i18n-context";
import { Icon } from "./icons";
import { CONTROLS_HEIGHT, playerHtml } from "./player-html";

const WebView = RNWebView as unknown as ComponentType<{
  ref?: Ref<{ postMessage: (msg: string) => void; injectJavaScript?: (js: string) => void }>;
  originWhitelist?: string[];
  source?: { html: string; baseUrl?: string };
  allowsInlineMediaPlayback?: boolean;
  allowsFullscreenVideo?: boolean;
  mediaPlaybackRequiresUserAction?: boolean;
  onMessage?: (event: { nativeEvent: { data: string } }) => void;
}>;
import { Text } from "./type";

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
  pdfId: string | null;
  chapters: Chapter[];
};

function mmss(s: number) {
  const n = Math.max(0, Math.floor(s));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
}

/** Index of the chapter that contains second `at`, or -1 before the first one. */
function chapterAt(chapters: Chapter[], at: number) {
  let found = -1;
  chapters.forEach((chapter, index) => {
    if (chapter.startS <= at) found = index;
  });
  return found;
}

export function VideoPlayer({
  token,
  courseId,
  videoId,
  onBack,
  onOpenNotes,
}: {
  token: string;
  courseId: string;
  videoId: string;
  onBack: () => void;
  onOpenNotes?: (file: { fileId: string; title: string }) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { lang, t } = useI18n();
  const web = useRef<{ postMessage: (msg: string) => void; injectJavaScript?: (js: string) => void } | null>(null);
  const [meta, setMeta] = useState<PlayPayload | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [activeChapter, setActiveChapter] = useState(-1);

  const load = useCallback(async () => {
    try {
      const payload = await api<PlayPayload>(`/courses/${courseId}/videos/${videoId}`, undefined, token);
      setMeta(payload);
      setActiveChapter(chapterAt(payload.chapters, payload.lastPosS));
    } catch (err) {
      setError(err ?? true);
    }
  }, [courseId, videoId, token]);

  useEffect(() => {
    void load();
  }, [load]);

  // Keep one source object: a new one on re-render could reload the video.
  const source = useMemo(
    () => ({
      html: meta
        ? playerHtml({
            youtubeId: meta.youtubeId,
            start: meta.lastPosS,
            durationS: meta.durationS,
            origin: apiBase(),
            labels: {
              play: t("play"),
              pause: t("pause"),
              back10: t("back10"),
              forward10: t("forward10"),
              fullScreen: t("fullScreen"),
              seekBar: t("seekBar"),
            },
          })
        : "",
      baseUrl: "https://www.youtube-nocookie.com",
    }),
    [meta], // eslint-disable-line react-hooks/exhaustive-deps
  );

  function onMessage(raw: string) {
    try {
      const msg = JSON.parse(raw) as { type: string; start?: number; end?: number; t?: number };
      // Before playback starts the player reports 0, which would drop the resume chapter.
      if (msg.type === "tick" && msg.t && meta) setActiveChapter(chapterAt(meta.chapters, msg.t));
      if (msg.type === "span" && msg.start != null && msg.end != null) {
        void api(
          `/courses/${courseId}/videos/${videoId}/watch`,
          { method: "POST", body: JSON.stringify({ intervals: [{ start: msg.start, end: msg.end }] }) },
          token,
        ).catch(() => undefined);
      }
    } catch {
      // Ignore malformed player pings.
    }
  }

  return (
    <View style={styles.shell}>
      <View style={[styles.dark, { paddingTop: insets.top }]}>
        <Pressable onPress={onBack} style={styles.back}>
          <Icon name="chevL" size={18} color="#CFE0F2" />
          <Text style={styles.backText}>{t("back")}</Text>
        </Pressable>
        {error ? <Text style={styles.error}>{errorText(lang, error, "videoFailed")}</Text> : null}
        {meta ? (
          <>
            <View style={[styles.frame, { height: Math.round(((width - 32) * 9) / 16) + CONTROLS_HEIGHT }]}>
              <WebView
                ref={web}
                originWhitelist={["*"]}
                source={source}
                allowsInlineMediaPlayback
                allowsFullscreenVideo
                mediaPlaybackRequiresUserAction={false}
                onMessage={(event) => onMessage(event.nativeEvent.data)}
              />
            </View>
            <Text style={styles.kicker}>
              {courseTitle(lang, meta.courseName, meta.courseNameAs)} · {t("videoN", { n: meta.n })}
            </Text>
            <Text style={styles.title}>{meta.title}</Text>
            <View style={styles.chips}>
              <View style={styles.chip}>
                <Icon name="clock" size={12} color="#CFE0F2" />
                <Text style={styles.chipText}>{t("metaMin", { n: Math.max(1, Math.round(meta.durationS / 60)) })}</Text>
              </View>
              <View style={styles.chip}>
                <Text style={styles.chipText}>
                  {t(meta.chapters.length === 1 ? "chapterOne" : "chapterMany", { n: meta.chapters.length })}
                </Text>
              </View>
              {meta.pdfId ? (
                <Pressable
                  style={styles.notesChip}
                  onPress={() => onOpenNotes?.({ fileId: meta.pdfId as string, title: `${meta.title} · ${t("notes")}` })}
                >
                  <Icon name="file" size={12} color="#FFD79A" />
                  <Text style={styles.notesChipText}>{t("notes")}</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}
      </View>
      {meta ? (
        <ScrollView contentContainerStyle={styles.body}>
          <View style={styles.chapterHead}>
            <Text style={styles.chapterHeadTitle}>{t("chapters")}</Text>
            <Text style={styles.meta}>{t("jumpAnywhere")}</Text>
          </View>
          <View style={styles.chapterCard}>
            {meta.chapters.map((chapter, index) => {
              const on = index === activeChapter;
              return (
                <Pressable
                  key={chapter.n}
                  style={[styles.chapter, index ? styles.chapterBorder : null, on ? { backgroundColor: colors.blueXL } : null]}
                  onPress={() => {
                    web.current?.injectJavaScript?.(`seek(${chapter.startS}); true;`);
                    setActiveChapter(index);
                  }}
                >
                  <View style={[styles.chapterN, on ? { backgroundColor: colors.blue } : null]}>
                    <Text style={[styles.chapterNText, on ? { color: colors.white } : null]}>{index + 1}</Text>
                  </View>
                  <Text style={[styles.chapterTitle, on ? { color: colors.blue } : null]}>{chapter.title}</Text>
                  <Text style={styles.stamp}>{mmss(chapter.startS)}</Text>
                </Pressable>
              );
            })}
          </View>
          {meta.pdfId ? (
            <Pressable
              style={styles.notesCard}
              onPress={() => onOpenNotes?.({ fileId: meta.pdfId as string, title: `${meta.title} · ${t("notes")}` })}
            >
              <Icon name="down" size={16} color={colors.blue} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notesTitle}>{t("chapterNotes")}</Text>
                <Text style={styles.meta}>{t("numberPrinted")}</Text>
              </View>
              <Text style={styles.open}>{t("open")}</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: "#EDF5FB" },
  dark: { backgroundColor: "#08111C", paddingHorizontal: 16, paddingBottom: 12 },
  back: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8 },
  backText: { color: "#CFE0F2", fontWeight: "700" },
  error: { color: colors.red, fontSize: 14 },
  frame: { width: "100%", overflow: "hidden", backgroundColor: "#0C1A2C" },
  kicker: { color: "#8FA9C6", fontSize: 12, fontWeight: "700", marginTop: 10 },
  title: { fontSize: 18, fontWeight: "800", color: colors.white, marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  chip: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.14)",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  chipText: { color: "#CFE0F2", fontSize: 11, fontWeight: "700" },
  notesChip: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: "rgba(233,160,32,0.2)",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  notesChipText: { color: "#FFD79A", fontSize: 11, fontWeight: "700" },
  body: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28 },
  chapterHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 },
  chapterHeadTitle: { fontSize: 14, fontWeight: "800", color: colors.ink },
  meta: { fontSize: 12, color: colors.mut },
  chapterCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  chapter: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  chapterBorder: { borderTopWidth: 1, borderTopColor: colors.line2 },
  chapterN: {
    width: 22,
    height: 22,
    borderRadius: 7,
    backgroundColor: colors.line2,
    alignItems: "center",
    justifyContent: "center",
  },
  chapterNText: { fontSize: 11, fontWeight: "800", color: colors.mut },
  stamp: { fontSize: 12, fontWeight: "700", color: colors.mut, fontVariant: ["tabular-nums"] },
  chapterTitle: { flex: 1, fontSize: 14, fontWeight: "700", color: colors.ink },
  notesCard: {
    marginTop: 10,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  notesTitle: { fontSize: 13.5, fontWeight: "800", color: colors.ink },
  open: { color: colors.blue, fontWeight: "800", fontSize: 12.5 },
});

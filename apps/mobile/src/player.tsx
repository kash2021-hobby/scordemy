import { colors } from "./tokens";
import { api, apiBase } from "./api";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type Ref } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView as RNWebView } from "react-native-webview";
import { Icon } from "./icons";

const WebView = RNWebView as unknown as ComponentType<{
  ref?: Ref<{ postMessage: (msg: string) => void; injectJavaScript?: (js: string) => void }>;
  originWhitelist?: string[];
  source?: { html: string; baseUrl?: string };
  allowsInlineMediaPlayback?: boolean;
  mediaPlaybackRequiresUserAction?: boolean;
  onMessage?: (event: { nativeEvent: { data: string } }) => void;
}>;
import { Text } from "./type";

type Chapter = { n: number; title: string; startS: number };

type PlayPayload = {
  videoId: string;
  n: number;
  courseName: string;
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

function playerHtml(youtubeId: string, start: number, origin: string) {
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html,body,#p{margin:0;height:100%;background:#0d1b2a;overflow:hidden}</style></head>
<body><div id="p"></div>
<script src="https://www.youtube.com/iframe_api"></script>
<script>
var player, spanStart = ${Math.floor(start)}, lastFlush = Date.now();
function post(type, extra){ window.ReactNativeWebView.postMessage(JSON.stringify(Object.assign({type:type}, extra||{}))); }
function flush(){
  if (!player || !player.getCurrentTime) return;
  var end = Math.floor(player.getCurrentTime());
  var startAt = Math.floor(spanStart);
  spanStart = end;
  lastFlush = Date.now();
  if (end > startAt) post('span', {start:startAt, end:end});
}
function onYouTubeIframeAPIReady(){
  player = new YT.Player('p', {
    videoId: ${JSON.stringify(youtubeId)},
    playerVars: { playsinline:1, rel:0, modestbranding:1, origin:${JSON.stringify(origin)}, enablejsapi:1 },
    events: {
      onReady: function(e){ if (${Math.floor(start)} > 0) e.target.seekTo(${Math.floor(start)}, true); post('ready'); },
      onStateChange: function(e){
        if (e.data === YT.PlayerState.PLAYING) { spanStart = e.target.getCurrentTime(); post('play'); }
        else { flush(); post('pause'); }
      }
    }
  });
  setInterval(function(){
    if (!player || !player.getCurrentTime) return;
    post('tick', {t: player.getCurrentTime()});
    if (Date.now() - lastFlush >= 10000) flush();
  }, 1000);
}
function seek(s){ if (player) { player.seekTo(s, true); spanStart = s; } }
document.addEventListener('message', function(e){ try { var m = JSON.parse(e.data); if (m.type==='seek') seek(m.s); } catch(x){} });
window.addEventListener('message', function(e){ try { var m = JSON.parse(e.data); if (m.type==='seek') seek(m.s); } catch(x){} });
</script></body></html>`;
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
  const web = useRef<{ postMessage: (msg: string) => void; injectJavaScript?: (js: string) => void } | null>(null);
  const [meta, setMeta] = useState<PlayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState(-1);

  const load = useCallback(async () => {
    try {
      const payload = await api<PlayPayload>(`/courses/${courseId}/videos/${videoId}`, undefined, token);
      setMeta(payload);
      setActiveChapter(chapterAt(payload.chapters, payload.lastPosS));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the video.");
    }
  }, [courseId, videoId, token]);

  useEffect(() => {
    void load();
  }, [load]);

  // Keep one source object: a new one on re-render could reload the video.
  const source = useMemo(
    () => ({
      html: meta ? playerHtml(meta.youtubeId, meta.lastPosS, apiBase()) : "",
      baseUrl: "https://www.youtube-nocookie.com",
    }),
    [meta],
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
          <Text style={styles.backText}>Batch</Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {meta ? (
          <>
            <View style={styles.frame}>
              <WebView
                ref={web}
                originWhitelist={["*"]}
                source={source}
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                onMessage={(event) => onMessage(event.nativeEvent.data)}
              />
            </View>
            <Text style={styles.kicker}>
              {meta.courseName} · Video {meta.n}
            </Text>
            <Text style={styles.title}>{meta.title}</Text>
            <View style={styles.chips}>
              <View style={styles.chip}>
                <Icon name="clock" size={12} color="#CFE0F2" />
                <Text style={styles.chipText}>{Math.max(1, Math.round(meta.durationS / 60))} min</Text>
              </View>
              <View style={styles.chip}>
                <Text style={styles.chipText}>
                  {meta.chapters.length} {meta.chapters.length === 1 ? "chapter" : "chapters"}
                </Text>
              </View>
              {meta.pdfId ? (
                <Pressable
                  style={styles.notesChip}
                  onPress={() => onOpenNotes?.({ fileId: meta.pdfId as string, title: `${meta.title} — notes` })}
                >
                  <Icon name="file" size={12} color="#FFD79A" />
                  <Text style={styles.notesChipText}>Notes</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}
      </View>
      {meta ? (
        <ScrollView contentContainerStyle={styles.body}>
          <View style={styles.chapterHead}>
            <Text style={styles.chapterHeadTitle}>Chapters</Text>
            <Text style={styles.meta}>Jump anywhere</Text>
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
              onPress={() => onOpenNotes?.({ fileId: meta.pdfId as string, title: `${meta.title} — notes` })}
            >
              <Icon name="down" size={16} color={colors.blue} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notesTitle}>Chapter notes · PDF</Text>
                <Text style={styles.meta}>Your number is printed on each page</Text>
              </View>
              <Text style={styles.open}>Open</Text>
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
  frame: { width: "100%", aspectRatio: 16 / 9, overflow: "hidden", backgroundColor: "#0C1A2C" },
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

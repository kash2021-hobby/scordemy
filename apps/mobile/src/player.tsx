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
  title: string;
  youtubeId: string;
  durationS: number;
  lastPosS: number;
  chapters: Chapter[];
};

function mmss(s: number) {
  const n = Math.max(0, Math.floor(s));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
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
}: {
  token: string;
  courseId: string;
  videoId: string;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const web = useRef<{ postMessage: (msg: string) => void; injectJavaScript?: (js: string) => void } | null>(null);
  const [meta, setMeta] = useState<PlayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setMeta(await api<PlayPayload>(`/courses/${courseId}/videos/${videoId}`, undefined, token));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the video.");
    }
  }, [courseId, videoId, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const html = useMemo(() => {
    if (!meta) return "";
    return playerHtml(meta.youtubeId, meta.lastPosS, apiBase());
  }, [meta]);

  function onMessage(raw: string) {
    try {
      const msg = JSON.parse(raw) as { type: string; start?: number; end?: number };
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
    <View style={[styles.shell, { paddingTop: insets.top }]}>
      <Pressable onPress={onBack} style={styles.back}>
        <Icon name="chevL" size={18} color={colors.blue} />
        <Text style={styles.backText}>Batch</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {meta ? (
        <>
          <View style={styles.frame}>
            <WebView
              ref={web}
              originWhitelist={["*"]}
              source={{ html, baseUrl: "https://www.youtube-nocookie.com" }}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              onMessage={(event) => onMessage(event.nativeEvent.data)}
            />
          </View>
          <Text style={styles.title}>{meta.title}</Text>
          <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
            {meta.chapters.map((chapter) => (
              <Pressable
                key={chapter.n}
                style={styles.chapter}
                onPress={() =>
                  web.current?.injectJavaScript?.(
                    `seek(${chapter.startS}); true;`,
                  )
                }
              >
                <Text style={styles.stamp}>{mmss(chapter.startS)}</Text>
                <Text style={styles.chapterTitle}>{chapter.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, paddingHorizontal: 16 },
  back: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 8 },
  backText: { color: colors.blue, fontWeight: "700" },
  error: { color: colors.red, fontSize: 14 },
  frame: { width: "100%", aspectRatio: 16 / 9, borderRadius: 16, overflow: "hidden", backgroundColor: colors.ink },
  title: { fontSize: 18, fontWeight: "800", color: colors.ink, marginTop: 12, marginBottom: 8 },
  chapter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  stamp: { width: 44, fontSize: 12, fontWeight: "700", color: colors.blue, fontVariant: ["tabular-nums"] },
  chapterTitle: { flex: 1, fontSize: 14, fontWeight: "700", color: colors.ink },
});

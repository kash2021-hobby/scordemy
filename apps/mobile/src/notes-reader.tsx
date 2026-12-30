import { colors, gradients } from "./tokens";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "./type";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { api, rewriteLocalApiUrl } from "./api";
import { errorText } from "./i18n";
import { useI18n } from "./i18n-context";
import { Icon } from "./icons";
import { pageReporter } from "./page-reporter";
import { useSecureScreen } from "./secure-screen";

function stampDate(at: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(at);
}

function toBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function readerHtml(base64: string) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <style>
    html, body { margin: 0; background: #fff; }
    canvas { width: 100%; display: block; margin: 0 0 8px; }
  </style>
</head>
<body>
  <div id="pages"></div>
  <script>
    // Tells the app which page is open: the one crossing the middle of the screen.
    let open = 0;
    let total = 0;
    function tell() {
      const sheets = [...document.querySelectorAll("canvas")];
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const now = atEnd ? sheets.length : sheets.filter((s) => s.getBoundingClientRect().top <= window.innerHeight / 2).length;
      if (now < 1 || now === open) return;
      open = now;
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ page: now, total: total }));
    }
    window.addEventListener("scroll", tell, { passive: true });
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const raw = atob("${base64}");
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
    pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise.then(async (pdf) => {
      const root = document.getElementById("pages");
      total = pdf.numPages;
      for (let n = 1; n <= pdf.numPages; n += 1) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale: 1.2 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        root.appendChild(canvas);
        if (n === 1) tell();
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      }
    });
  </script>
</body>
</html>`;
}

export function NotesReader({
  token,
  fileId,
  title,
  pages,
  phone,
  onBack,
}: {
  token: string;
  fileId: string;
  title: string;
  pages?: number;
  phone: string;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [open, setOpen] = useState<{ page: number; total: number } | null>(null);
  // A GK chapter remembers how far it was read. Course notes have no such record.
  const reporter = useRef<ReturnType<typeof pageReporter> | null>(null);
  const furthest = useRef(0);
  useSecureScreen();
  const label = useMemo(() => `${phone} · ${stampDate(new Date())}`, [phone]);

  useEffect(() => {
    let cancelled = false;
    furthest.current = 0;
    setOpen(null);
    api<Array<{ id: string; pdfId: string | null }>>("/gk", undefined, token)
      .then((chapters) => {
        const chapter = chapters.find((row) => row.pdfId === fileId);
        if (cancelled || !chapter) return;
        reporter.current = pageReporter((page) =>
          api(`/gk/${chapter.id}/pages`, { method: "POST", body: JSON.stringify({ page }) }, token),
        );
        if (furthest.current > 0) reporter.current.reached(furthest.current);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      reporter.current = null;
    };
  }, [fileId, token]);

  function onMessage(event: { nativeEvent: { data: string } }) {
    try {
      const { page, total } = JSON.parse(event.nativeEvent.data) as { page?: unknown; total?: unknown };
      if (typeof page !== "number" || typeof total !== "number") return;
      setOpen({ page, total });
      furthest.current = Math.max(furthest.current, page);
      reporter.current?.reached(page);
    } catch {
      // Not a message from our page.
    }
  }

  async function back() {
    await reporter.current?.settled();
    onBack();
  }

  useEffect(() => {
    let cancelled = false;
    api<{ url: string }>(`/files/${fileId}/url`, { method: "POST", body: JSON.stringify({}) }, token)
      .then(async (signed) => {
        const response = await fetch(rewriteLocalApiUrl(signed.url));
        if (!response.ok) throw new Error("This file link has expired.");
        const bytes = await response.arrayBuffer();
        if (!cancelled) setHtml(readerHtml(toBase64(bytes)));
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err ?? true);
      });
    return () => {
      cancelled = true;
    };
  }, [fileId, token]);

  return (
    <LinearGradient colors={[...gradients.screen]} style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.header}>
        <Pressable accessibilityLabel={t("back")} onPress={() => void back()} style={styles.back}>
          <Icon name="chevL" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.back} />
      </View>
      <View style={styles.sheet}>
        <View pointerEvents="none" style={styles.watermark}>
          {Array.from({ length: 8 }, (_, index) => (
            <Text key={index} style={styles.watermarkText}>
              {label}
            </Text>
          ))}
        </View>
        <Text style={styles.kicker}>{pages ? t("pageSheet", { n: pages }) : t("watermarked")}</Text>
        {error ? <Text style={styles.error}>{errorText(lang, error, "notesFailed")}</Text> : null}
        {html ? (
          <WebView originWhitelist={["*"]} source={{ html }} onMessage={onMessage} style={styles.webview} />
        ) : !error ? (
          <Text style={styles.meta}>{t("openingNotes")}</Text>
        ) : null}
        <Text style={styles.footer}>
          {open ? `${t("pageOf", { n: open.page, total: open.total })} · ` : ""}
          {t("numberPrinted")}
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  back: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  title: { flex: 1, textAlign: "center", fontSize: 15, fontWeight: "800", color: colors.ink },
  sheet: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    overflow: "hidden",
  },
  watermark: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-24deg" }],
    opacity: 0.055,
    zIndex: 2,
  },
  watermarkText: { color: colors.blue, fontWeight: "800", fontSize: 19, lineHeight: 44, textAlign: "center" },
  kicker: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#0E7490",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
    zIndex: 1,
  },
  webview: { flex: 1, backgroundColor: colors.white },
  meta: { fontSize: 13, color: colors.mut, marginTop: 8 },
  error: { color: colors.red, fontSize: 13 },
  footer: { fontSize: 12.5, color: colors.mut, textAlign: "center", marginTop: 8 },
});

import { colors, gradients } from "./src/tokens";
import { type MeResponse, type SendOtpResponse, type VerifyOtpResponse } from "./src/types";
// One file each: importing from the package root puts all 30 font files in the app.
import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { Figtree_800ExtraBold } from "@expo-google-fonts/figtree/800ExtraBold";
import { JetBrainsMono_700Bold } from "@expo-google-fonts/jetbrains-mono/700Bold";
import { useFonts } from "expo-font";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { PullRefresh, usePullRefresh } from "./src/refresh";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, TextInput, type TextInputInstance } from "./src/type";
import { api, onSessionExpired } from "./src/api";
import { TabBar, type StudentTab } from "./src/chrome";
import { CreateAccount } from "./src/create-account";
import { errorText, type Lang } from "./src/i18n";
import { I18nProvider, useI18n } from "./src/i18n-context";
import { Icon } from "./src/icons";
import { parseStudentLink, type StudentLink } from "./src/links";
import { NotesReader } from "./src/notes-reader";
import { needsProfile } from "./src/profile";
import { clearSession, deviceFingerprint, readAccessToken, readRefreshToken, saveSession } from "./src/session";
import { StudentMocks } from "./src/mocks";
import { VideoPlayer } from "./src/player";
import {
  AdminTimelineCompanion,
  StudentBatch,
  StudentGk,
  StudentHome,
  StudentYou,
  type OpenNotes,
} from "./src/timeline";

function digitsOnly(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}

function displayPhone(digits: string) {
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}

function Shell() {
  const [token, setToken] = useState<string | null>(null);
  /** The screen a link asked for. It waits here while the student logs in. */
  const [link, setLink] = useState<StudentLink | null>(null);
  const clearLink = useCallback(() => setLink(null), []);
  const [ready, setReady] = useState(false);
  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
    JetBrainsMono_700Bold,
  });

  const signOutSession = useCallback(() => setToken(null), []);

  useEffect(() => {
    onSessionExpired(signOutSession);
    return () => onSessionExpired(null);
  }, [signOutSession]);

  useEffect(() => {
    const take = (url?: string | null) => {
      const next = parseStudentLink(url);
      if (next) setLink(next);
    };
    void Linking.getInitialURL().then(take);
    const sub = Linking.addEventListener("url", ({ url }) => take(url));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    readAccessToken()
      .then((stored) => setToken(stored))
      .finally(() => setReady(true));
  }, []);

  if (!ready || !fontsLoaded) {
    return <LinearGradient colors={[...gradients.screen]} style={styles.screen} />;
  }
  return (
    <SafeAreaProvider>
      {!token ? (
        <Login onSignedIn={setToken} />
      ) : (
        <Home token={token} link={link} onLinkUsed={clearLink} onSignedOut={signOutSession} />
      )}
    </SafeAreaProvider>
  );
}

const LANGS: Array<[Lang, "english" | "assamese"]> = [
  ["en", "english"],
  ["as", "assamese"],
];

function Login({ onSignedIn }: { onSignedIn: (token: string) => void }) {
  const { lang, setLang, t } = useI18n();
  // Set only when someone picks a language here, so login never changes an account by accident.
  const [pickedLang, setPickedLang] = useState<Lang | null>(null);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const boxes = useRef<Array<TextInputInstance | null>>([]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function sendCode() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<SendOtpResponse>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone, deviceFingerprint: await deviceFingerprint() }),
      });
      setSent(true);
      setWait(result.resendAfterSeconds || 30);
    } catch (err) {
      setError(errorText(lang, err, "sendFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setBusy(true);
    setError(null);
    try {
      const session = await api<VerifyOtpResponse>("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({
          phone,
          otp: otp.join(""),
          deviceFingerprint: await deviceFingerprint(),
        }),
      });
      await saveSession(session.accessToken, session.refreshToken);
      // A new account starts in the language of the login page.
      const wanted = needsProfile(session.user) ? lang : pickedLang;
      if (session.user.role === "student" && wanted && wanted !== session.user.lang) {
        await api("/me", { method: "PATCH", body: JSON.stringify({ lang: wanted }) }, session.accessToken).catch(
          () => undefined,
        );
      }
      onSignedIn(session.accessToken);
    } catch (err) {
      setError(errorText(lang, err, "verifyFailed"));
    } finally {
      setBusy(false);
    }
  }

  const insets = useSafeAreaInsets();

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!sent) return false;
      setSent(false);
      setOtp(["", "", "", "", "", ""]);
      setError(null);
      return true;
    });
    return () => sub.remove();
  }, [sent]);

  return (
    <LinearGradient colors={[...gradients.hero]} style={styles.loginShell}>
      <StatusBar style="dark" />
      <View style={styles.bloomA} />
      <View style={styles.bloomB} />
      <ScrollView
        contentContainerStyle={[styles.login, { paddingTop: insets.top + 18, paddingBottom: Math.max(insets.bottom, 16) }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <View style={styles.mark}>
            <Text style={styles.markText}>S</Text>
          </View>
          <View accessibilityLabel={t("language")} style={{ flexDirection: "row", gap: 6 }}>
            {LANGS.map(([code, label]) => (
              <Pressable
                key={code}
                accessibilityRole="button"
                accessibilityState={{ selected: lang === code }}
                hitSlop={{ top: 8, bottom: 8 }}
                onPress={() => {
                  setPickedLang(code);
                  setLang(code);
                }}
                style={[styles.langChip, lang === code ? styles.langChipOn : null]}
              >
                <Text style={[styles.langText, lang === code ? { color: colors.white } : null]}>{t(label)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Text style={styles.title}>Scordemy</Text>
        <Text style={styles.sub}>{t("loginTagline")}</Text>
        <Text style={styles.label}>{t("phoneLabel")}</Text>
        <Text style={styles.hint}>{t("phoneHint")}</Text>
        <View style={styles.phoneField}>
          <Text style={styles.prefix}>+91</Text>
          <View style={styles.rule} />
          <TextInput
            value={displayPhone(phone)}
            onChangeText={(value) => setPhone(digitsOnly(value))}
            keyboardType="phone-pad"
            placeholder="98640 12345"
            placeholderTextColor={colors.mut2}
            style={styles.phone}
          />
        </View>
        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(node) => {
                boxes.current[index] = node;
              }}
              value={digit}
              keyboardType="number-pad"
              maxLength={1}
              onChangeText={(value) => {
                const next = otp.slice();
                next[index] = value.replace(/\D/g, "").slice(-1);
                setOtp(next);
                if (next[index] && index < 5) boxes.current[index + 1]?.focus();
              }}
              mono
              style={styles.otp}
            />
          ))}
        </View>
        <View style={styles.resendRow}>
          <Text style={styles.tiny}>{sent ? t("codeSent") : t("enterCode")}</Text>
          {sent ? (
            wait > 0 ? (
              <Text style={styles.resend}>{t("resendIn", { time: `0:${String(wait).padStart(2, "0")}` })}</Text>
            ) : (
              <Pressable onPress={() => void sendCode()}>
                <Text style={styles.resend}>{t("resendOtp")}</Text>
              </Pressable>
            )
          ) : null}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={busy} onPress={sent ? verify : sendCode} style={styles.button}>
          <Text style={styles.buttonText}>{sent ? t("verifyContinue") : t("sendOtp")}</Text>
        </Pressable>
        <Text style={styles.centerHint}>{t("onePhone")}</Text>
        <View style={styles.shieldRow}>
          <Icon name="shield" size={14} color={colors.green} />
          <Text style={styles.shield}>{t("numberDecides")}</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function Home({
  token,
  link,
  onLinkUsed,
  onSignedOut,
}: {
  token: string;
  link: StudentLink | null;
  onLinkUsed: () => void;
  onSignedOut: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { lang, setLang, t } = useI18n();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [meError, setMeError] = useState<unknown>(null);
  const [tab, setTab] = useState<StudentTab>("home");
  const [tabHistory, setTabHistory] = useState<StudentTab[]>([]);
  const [notes, setNotes] = useState<OpenNotes | null>(null);
  const [batch, setBatch] = useState<{ courseId?: string } | null>(null);
  const [mockId, setMockId] = useState<string | null>(null);
  const clearMockId = useCallback(() => setMockId(null), []);
  const [inTest, setInTest] = useState(false);
  const [watch, setWatch] = useState<{ courseId: string; videoId: string } | null>(null);

  const refreshMe = useCallback(async () => {
    try {
      const user = await api<MeResponse>("/me", undefined, token);
      setMe(user);
      setMeError(null);
      if (user.role === "student") setLang(user.lang === "as" ? "as" : "en");
    } catch (err) {
      // An ended session signs out through onSessionExpired. Anything else, such as
      // no network, keeps the student signed in.
      setMeError(err ?? true);
    }
  }, [token, setLang]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const { refreshing, onRefresh } = usePullRefresh(refreshMe);

  function selectTab(next: StudentTab) {
    setNotes(null);
    setWatch(null);
    setBatch(null);
    if (next === tab) return;
    setTabHistory((history) => [...history, tab]);
    setTab(next);
  }

  function openLink(to: StudentLink) {
    setNotes(null);
    setWatch(null);
    setBatch(null);
    if (to.screen === "batch") setBatch({ courseId: to.courseId });
    else if (to.screen === "watch") setWatch({ courseId: to.courseId, videoId: to.videoId });
    else if (to.screen === "notes") setNotes({ fileId: to.fileId, title: to.title ?? t("notes"), pages: to.pages });
    else {
      selectTab(to.screen);
      if (to.screen === "mocks" && to.mockId) setMockId(to.mockId);
    }
  }

  // Only students have these screens. During a test the link waits, so no answer is lost.
  const role = me?.role;
  const isNew = me ? needsProfile(me) : false;
  useEffect(() => {
    if (!link || !role || isNew || inTest) return;
    onLinkUsed();
    if (role === "student") openLink(link);
  }, [link, role, isNew, inTest]); // eslint-disable-line react-hooks/exhaustive-deps

  /** A card on Home: one of our screens opens here, anything else in the browser. */
  function openCard(url: string) {
    const to = url.startsWith("/") ? parseStudentLink(url) : null;
    if (to) openLink(to);
    else if (url.startsWith("https://")) void Linking.openURL(url).catch(() => undefined);
  }

  function goBack() {
    if (notes) {
      setNotes(null);
      return true;
    }
    if (watch) {
      setWatch(null);
      return true;
    }
    if (batch) {
      setBatch(null);
      return true;
    }
    if (tabHistory.length > 0) {
      const previous = tabHistory[tabHistory.length - 1];
      setTabHistory((history) => history.slice(0, -1));
      setTab(previous);
      return true;
    }
    if (tab !== "home") {
      setTab("home");
      return true;
    }
    return false;
  }

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", goBack);
    return () => sub.remove();
  }, [notes, watch, batch, tab, tabHistory]);

  async function signOut() {
    const refresh = await readRefreshToken();
    await api("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken: refresh }),
    });
    await clearSession();
    onSignedOut();
  }

  if (me && isNew) {
    return <CreateAccount token={token} me={me} onSaved={setMe} onChangeNumber={() => void signOut()} />;
  }

  if (watch) {
    return (
      <LinearGradient colors={[...gradients.screen]} style={styles.shell}>
        <VideoPlayer
          key={watch.videoId}
          token={token}
          courseId={watch.courseId}
          videoId={watch.videoId}
          onBack={() => setWatch(null)}
          onOpenNotes={(file) => {
            setWatch(null);
            setNotes(file);
          }}
        />
      </LinearGradient>
    );
  }

  if (notes) {
    return (
      <NotesReader
        token={token}
        fileId={notes.fileId}
        title={notes.title}
        pages={notes.pages}
        phone={me?.phone ?? ""}
        onBack={() => {
          goBack();
        }}
      />
    );
  }

  if (me?.role === "student" && batch) {
    return (
      <LinearGradient colors={[...gradients.screen]} style={styles.shell}>
        <View style={styles.body}>
          <StudentBatch
            key={batch.courseId ?? "own"}
            token={token}
            linkedCourseId={batch.courseId}
            onOpenNotes={setNotes}
            onOpenWatch={(courseId, videoId) => setWatch({ courseId, videoId })}
            onOpenMocks={(id) => {
              selectTab("mocks");
              setMockId(id ?? null);
            }}
            onBack={() => {
              goBack();
            }}
          />
        </View>
        <TabBar tab="home" onTab={selectTab} />
      </LinearGradient>
    );
  }

  const student = me?.role === "student";
  const admin = me?.role === "admin";

  return (
    <LinearGradient colors={[...gradients.screen]} style={styles.shell}>
      <StatusBar style="dark" />
      <View style={styles.body}>
        {student && tab === "home" ? (
          <StudentHome
            token={token}
            me={me}
            onOpenNotes={setNotes}
            onTab={selectTab}
            onBatch={() => setBatch({})}
            onOpenLink={openCard}
            onOpenWatch={(courseId, videoId) => setWatch({ courseId, videoId })}
            onRefreshMe={refreshMe}
          />
        ) : null}
        {student && tab === "gk" ? <StudentGk token={token} onOpenNotes={setNotes} /> : null}
        {student && tab === "you" ? <StudentYou token={token} me={me} onSignOut={signOut} onRefreshMe={refreshMe} /> : null}
        {student && tab === "journey" ? (
          <ScrollView
            style={styles.body}
            contentContainerStyle={[styles.page, { paddingTop: insets.top + 12, flexGrow: 1 }]}
            alwaysBounceVertical
            overScrollMode="always"
            refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
          >
            <Text style={styles.pageTitle}>{t("navJourney")}</Text>
            <Text style={styles.pageSub}>{t("journeySoon")}</Text>
          </ScrollView>
        ) : null}
        {student && tab === "mocks" ? (
          <StudentMocks token={token} linkedMockId={mockId} onLinkUsed={clearMockId} onTestChange={setInTest} />
        ) : null}
        {admin ? <AdminTimelineCompanion token={token} onSignOut={signOut} /> : null}
        {!student && !admin ? (
          <ScrollView
            style={styles.body}
            contentContainerStyle={[styles.page, { paddingTop: insets.top + 12, flexGrow: 1 }]}
            alwaysBounceVertical
            overScrollMode="always"
            refreshControl={<PullRefresh refreshing={refreshing} onRefresh={() => void onRefresh()} offset={insets.top} />}
          >
            <Text style={styles.pageTitle}>{me?.name ?? "Scordemy"}</Text>
            <Text style={styles.pageSub}>
              {me ? `Signed in as ${me.role}.` : meError ? `${errorText(lang, meError, "meFailed")} ${t("pullRetry")}` : t("opening")}
            </Text>
            <Pressable onPress={() => void signOut()}>
              <Text style={styles.link}>{t("logout")}</Text>
            </Pressable>
          </ScrollView>
        ) : null}
      </View>
      {student && !inTest ? <TabBar tab={tab} onTab={selectTab} /> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, paddingTop: 72 },
  shell: { flex: 1 },
  body: { flex: 1 },
  loginShell: { flex: 1, overflow: "hidden" },
  login: { flexGrow: 1, paddingHorizontal: 22 },
  bloomA: {
    position: "absolute",
    right: -46,
    top: -70,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(123,222,175,0.38)",
  },
  bloomB: {
    position: "absolute",
    right: 60,
    top: -24,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(168,232,205,0.42)",
  },
  mark: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.blue,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  langChip: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 999,
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
    borderWidth: 1,
    borderColor: colors.line,
  },
  langChipOn: { backgroundColor: colors.blue, borderColor: colors.blue },
  langText: { fontSize: 12.5, fontWeight: "700", color: colors.ink2 },
  markText: { color: colors.white, fontWeight: "800", fontSize: 20 },
  title: { fontSize: 24, fontWeight: "800", color: colors.ink, marginTop: 22, letterSpacing: -0.4 },
  sub: { color: colors.mut, marginTop: 6, lineHeight: 20, fontSize: 14, maxWidth: 280 },
  label: { marginTop: 30, fontWeight: "800", color: colors.ink, fontSize: 13 },
  phoneField: {
    marginTop: 10,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.blue,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  prefix: { fontWeight: "800", fontSize: 15, color: colors.ink },
  rule: { width: 1, height: 20, backgroundColor: colors.line },
  phone: { flex: 1, color: colors.ink, fontWeight: "700", fontSize: 15, letterSpacing: 0.8 },
  hint: { color: colors.mut, marginTop: 4, fontSize: 12.5 },
  otpRow: { flexDirection: "row", gap: 6, marginTop: 18 },
  otp: {
    flex: 1,
    minWidth: 0,
    height: 54,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    textAlign: "center",
    fontWeight: "800",
    fontSize: 20,
    color: colors.ink,
    paddingHorizontal: 0,
  },
  resendRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  tiny: { fontSize: 12.5, color: colors.mut },
  resend: { fontSize: 12.5, fontWeight: "700", color: colors.blue },
  error: { color: colors.red, marginTop: 8, fontSize: 13 },
  button: {
    marginTop: 18,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.blue,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 14.5 },
  centerHint: { color: colors.mut, marginTop: 12, fontSize: 12.5, textAlign: "center", lineHeight: 18 },
  shieldRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingBottom: 8 },
  shield: { color: colors.green, fontWeight: "700", fontSize: 12.5 },
  page: { paddingHorizontal: 16, paddingTop: 64 },
  pageTitle: { fontSize: 20, fontWeight: "800", color: colors.ink, letterSpacing: -0.2 },
  pageSub: { color: colors.mut, marginTop: 8, lineHeight: 20, fontSize: 14 },
  link: { color: colors.blue, fontWeight: "700", marginTop: 16, fontSize: 14 },
});

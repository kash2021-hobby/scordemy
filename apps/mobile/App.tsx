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
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { PullRefresh, usePullRefresh } from "./src/refresh";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, TextInput, type TextInputInstance } from "./src/type";
import { api, onSessionExpired } from "./src/api";
import { TabBar, type StudentTab } from "./src/chrome";
import { Icon } from "./src/icons";
import { NotesReader } from "./src/notes-reader";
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
  const [token, setToken] = useState<string | null>(null);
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
    readAccessToken()
      .then((stored) => setToken(stored))
      .finally(() => setReady(true));
  }, []);

  if (!ready || !fontsLoaded) {
    return <LinearGradient colors={[...gradients.screen]} style={styles.screen} />;
  }
  return (
    <SafeAreaProvider>
      {!token ? <Login onSignedIn={setToken} /> : <Home token={token} onSignedOut={signOutSession} />}
    </SafeAreaProvider>
  );
}

function Login({ onSignedIn }: { onSignedIn: (token: string) => void }) {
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
      setError(err instanceof Error ? err.message : "Could not send the code");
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
      onSignedIn(session.accessToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify");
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
        <View style={styles.mark}>
          <Text style={styles.markText}>S</Text>
        </View>
        <Text style={styles.title}>Scordemy</Text>
        <Text style={styles.sub}>Learn for Assam&apos;s government exams, in Assamese and English.</Text>
        <Text style={styles.label}>Your phone number</Text>
        <Text style={styles.hint}>No password. We send a 6-digit code.</Text>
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
          <Text style={styles.tiny}>{sent ? "Code sent to your phone" : "Enter the 6-digit code"}</Text>
          {sent ? (
            wait > 0 ? (
              <Text style={styles.resend}>Resend in 0:{String(wait).padStart(2, "0")}</Text>
            ) : (
              <Pressable onPress={() => void sendCode()}>
                <Text style={styles.resend}>Resend</Text>
              </Pressable>
            )
          ) : null}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable disabled={busy} onPress={sent ? verify : sendCode} style={styles.button}>
          <Text style={styles.buttonText}>{sent ? "Verify & continue" : "Send code"}</Text>
        </Pressable>
        <Text style={styles.centerHint}>One phone, one account. Signing in on a new phone signs out the old one.</Text>
        <View style={styles.shieldRow}>
          <Icon name="shield" size={14} color={colors.green} />
          <Text style={styles.shield}>Your number decides what you can see</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function Home({ token, onSignedOut }: { token: string; onSignedOut: () => void }) {
  const insets = useSafeAreaInsets();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [meError, setMeError] = useState<string | null>(null);
  const [tab, setTab] = useState<StudentTab>("home");
  const [tabHistory, setTabHistory] = useState<StudentTab[]>([]);
  const [notes, setNotes] = useState<OpenNotes | null>(null);
  const [batch, setBatch] = useState(false);
  const [inTest, setInTest] = useState(false);
  const [watch, setWatch] = useState<{ courseId: string; videoId: string } | null>(null);

  const refreshMe = useCallback(async () => {
    try {
      const user = await api<MeResponse>("/me", undefined, token);
      setMe(user);
      setMeError(null);
    } catch (err) {
      // An ended session signs out through onSessionExpired. Anything else, such as
      // no network, keeps the student signed in.
      setMeError(err instanceof Error ? err.message : "Could not load your account.");
    }
  }, [token]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const { refreshing, onRefresh } = usePullRefresh(refreshMe);

  function selectTab(next: StudentTab) {
    setNotes(null);
    setWatch(null);
    if (batch) setBatch(false);
    if (next === tab) return;
    setTabHistory((history) => [...history, tab]);
    setTab(next);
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
      setBatch(false);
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

  if (watch) {
    return (
      <LinearGradient colors={[...gradients.screen]} style={styles.shell}>
        <VideoPlayer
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
            token={token}
            onOpenNotes={setNotes}
            onOpenWatch={(courseId, videoId) => setWatch({ courseId, videoId })}
            onOpenMocks={() => {
              setBatch(false);
              setTab("mocks");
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
            onBatch={() => setBatch(true)}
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
            <Text style={styles.pageTitle}>Journey</Text>
            <Text style={styles.pageSub}>Journey opens in a later phase. Home, batch, GK, and You are ready now.</Text>
          </ScrollView>
        ) : null}
        {student && tab === "mocks" ? <StudentMocks token={token} onTestChange={setInTest} /> : null}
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
              {me ? `Signed in as ${me.role}.` : meError ? `${meError} Pull down to try again.` : "Loading…"}
            </Text>
            <Pressable onPress={() => void signOut()}>
              <Text style={styles.link}>Log out</Text>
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

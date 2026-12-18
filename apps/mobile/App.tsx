import { colors } from "./src/tokens";
import { sampleIds, type CourseAccessResponse, type MeResponse, type SendOtpResponse, type VerifyOtpResponse } from "./src/types";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "./src/api";
import { clearSession, deviceFingerprint, readAccessToken, readRefreshToken, saveSession } from "./src/session";

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    readAccessToken()
      .then((stored) => setToken(stored))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <View style={styles.screen} />;
  if (!token) return <Login onSignedIn={setToken} />;
  return <Home token={token} onSignedOut={() => setToken(null)} />;
}

function Login({ onSignedIn }: { onSignedIn: (token: string) => void }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setError(null);
    try {
      await api<SendOtpResponse>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone, deviceFingerprint: await deviceFingerprint() }),
      });
      setSent(true);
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

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.mark}>
        <Text style={styles.markText}>S</Text>
      </View>
      <Text style={styles.title}>Scordemy</Text>
      <Text style={styles.sub}>Learn for Assam&apos;s government exams, in Assamese and English.</Text>
      <Text style={styles.label}>Your phone number</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="98XXXXXXXX"
        placeholderTextColor={colors.mut2}
        style={styles.phone}
      />
      <Text style={styles.hint}>No password. We send a 6-digit code.</Text>
      {sent ? (
        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              value={digit}
              keyboardType="number-pad"
              maxLength={1}
              onChangeText={(value) => {
                const next = otp.slice();
                next[index] = value.replace(/\D/g, "").slice(-1);
                setOtp(next);
              }}
              style={styles.otp}
            />
          ))}
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable disabled={busy} onPress={sent ? verify : send} style={styles.button}>
        <Text style={styles.buttonText}>{sent ? "Verify & continue" : "Send code"}</Text>
      </Pressable>
      <Text style={styles.hint}>One phone, one account. Signing in on a new phone signs out the old one.</Text>
    </View>
  );
}

function Home({ token, onSignedOut }: { token: string; onSignedOut: () => void }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [detail, setDetail] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<MeResponse>("/me", undefined, token)
      .then((user) => {
        if (!cancelled) setMe(user);
      })
      .catch(() => {
        if (cancelled) return;
        void clearSession().then(() => onSignedOut());
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const student = me?.role === "student";

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{me?.name ?? "Scordemy"}</Text>
      <Text style={styles.sub}>
        {student
          ? "Student home. The learning track builds the player, mocks, and daily plan here."
          : `Signed in as ${me?.role ?? "staff"}. Student study screens are not this role.`}
      </Text>
      {student ? (
        <Pressable
          style={styles.button}
          onPress={async () => {
            try {
              const course = await api<CourseAccessResponse>(`/courses/${sampleIds.courseId}`, undefined, token);
              setDetail(`${course.name} · ${course.videos[0]?.title ?? "no videos"}`);
            } catch (error) {
              setDetail(error instanceof Error ? error.message : "No access");
            }
          }}
        >
          <Text style={styles.buttonText}>Check sample course</Text>
        </Pressable>
      ) : null}
      {detail ? <Text style={styles.sub}>{detail}</Text> : null}
      <Pressable
        onPress={async () => {
          const refresh = await readRefreshToken();
          await api("/auth/logout", {
            method: "POST",
            body: JSON.stringify({ refreshToken: refresh }),
          });
          await clearSession();
          onSignedOut();
        }}
      >
        <Text style={styles.link}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.blueXL, padding: 24, paddingTop: 72 },
  mark: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  markText: { color: colors.white, fontWeight: "800", fontSize: 20 },
  title: { fontSize: 22, fontWeight: "800", color: colors.ink, marginTop: 16 },
  sub: { color: colors.mut, marginTop: 6, lineHeight: 20 },
  label: { marginTop: 22, fontWeight: "700", color: colors.ink },
  phone: {
    marginTop: 8,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.blue,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    color: colors.ink,
  },
  hint: { color: colors.mut2, marginTop: 8, fontSize: 13 },
  otpRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  otp: {
    width: 44,
    height: 50,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    textAlign: "center",
    fontWeight: "700",
    color: colors.ink,
  },
  error: { color: colors.red, marginTop: 8 },
  button: {
    marginTop: 16,
    height: 40,
    borderRadius: 11,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: colors.white, fontWeight: "800" },
  link: { color: colors.blue, fontWeight: "700", marginTop: 16 },
});

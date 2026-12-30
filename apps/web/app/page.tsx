"use client";

import { Icon } from "../components/icons";
import { type Lang, errorText } from "../lib/i18n";
import { I18nProvider, useI18n } from "../lib/i18n-context";
import { safeNext } from "../lib/links";
import type { SendOtpResponse, VerifyOtpResponse } from "../lib/types";
import { useRouter } from "next/navigation";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { api, deviceFingerprint, homeForRole, writeCachedMe } from "../lib/api";

function digitsOnly(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}

function displayPhone(digits: string) {
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/** Where to go after login: the student page from the link, or the home page of the role. */
function afterLogin(role: string) {
  const next = role === "student" ? safeNext(new URLSearchParams(window.location.search).get("next")) : null;
  return next ?? homeForRole(role);
}

const LANGS: Array<[Lang, "english" | "assamese"]> = [
  ["en", "english"],
  ["as", "assamese"],
];

function Login() {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  // Set only when someone picks a language here, so login never changes an account by accident.
  const [pickedLang, setPickedLang] = useState<Lang | null>(null);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const boxes = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    api<{ id: string; phone: string; name: string | null; role: string; plan: string; lang: string }>("/me")
      .then((user) => {
        writeCachedMe(user);
        router.replace(afterLogin(user.role));
      })
      .catch(() => undefined);
  }, [router]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function sendCode() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<SendOtpResponse>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone, deviceFingerprint: deviceFingerprint() }),
      });
      setSent(true);
      setWait(result.resendAfterSeconds || 30);
      boxes.current[0]?.focus();
    } catch (err) {
      setError(errorText(lang, err, "sendFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!sent) {
      await sendCode();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const session = await api<VerifyOtpResponse>("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({
          phone,
          otp: otp.join(""),
          deviceFingerprint: deviceFingerprint(),
        }),
      });
      const user = session.user;
      if (user.role === "student" && pickedLang && pickedLang !== user.lang) {
        await api("/me", { method: "PATCH", body: JSON.stringify({ lang: pickedLang }) })
          .then(() => {
            user.lang = pickedLang;
          })
          .catch(() => undefined);
      }
      writeCachedMe(user);
      router.replace(afterLogin(user.role));
    } catch (err) {
      setError(errorText(lang, err, "verifyFailed"));
    } finally {
      setBusy(false);
    }
  }

  function onOtpKey(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      boxes.current[index - 1]?.focus();
    }
  }

  const clock = `0:${String(wait).padStart(2, "0")}`;

  return (
    <div className="login-web">
      <section className="login-web-hero">
        <img className="login-logo" src="/scordemy-logo.png" alt="Scordemy" />
        <img
          className="login-hero-art"
          src="/login-hero.png"
          alt="The exam won't wait. Start the right batch today."
        />
      </section>
      <section className="login-web-form">
        <form onSubmit={send}>
          <div role="group" aria-label={t("language")} style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 14 }}>
            {LANGS.map(([code, label]) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                className={lang === code ? "chip b" : "chip o"}
                style={{ height: 28, padding: "0 12px", fontSize: 12.5, cursor: "pointer", border: "1px solid #dce8f2" }}
                onClick={() => {
                  setPickedLang(code);
                  void setLang(code);
                }}
              >
                {t(label)}
              </button>
            ))}
          </div>
          {!sent ? (
            <>
              <h2 className="form-title">{t("loginTitle")}</h2>
              <p className="form-sub">{t("loginSub")}</p>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#5b6b7e", marginTop: 22 }}>{t("phoneLabel")}</div>
              <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 4 }}>{t("phoneHint")}</div>
              <label className="phone-field">
                <span style={{ fontSize: 14, fontWeight: 800 }}>+91</span>
                <span style={{ width: 1, height: 20, background: "#dce8f2" }} />
                <input
                  value={displayPhone(phone)}
                  onChange={(event) => setPhone(digitsOnly(event.target.value))}
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="98640 12345"
                />
              </label>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setOtp(["", "", "", "", "", ""]);
                  setError(null);
                }}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "#1b60d8",
                  fontWeight: 700,
                  fontSize: 13,
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Icon name="chevL" size={16} color="#1b60d8" /> {t("changeNumber")}
              </button>
              <h2 className="form-title" style={{ marginTop: 12 }}>
                {t("verifyOtp")}
              </h2>
              <p className="form-sub">
                {t("codeSentTo")} <b style={{ color: "#0d1b2a" }}>+91 {displayPhone(phone)}</b>
              </p>
              <div className="otp-row">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(node) => {
                      boxes.current[index] = node;
                    }}
                    value={digit}
                    inputMode="numeric"
                    maxLength={1}
                    onKeyDown={(event) => onOtpKey(index, event)}
                    onChange={(event) => {
                      const raw = event.target.value.replace(/\D/g, "");
                      if (raw.length > 1) {
                        const next = raw.slice(0, 6).split("");
                        setOtp([...next, ...Array(6 - next.length).fill("")].slice(0, 6));
                        boxes.current[Math.min(next.length, 5)]?.focus();
                        return;
                      }
                      const next = otp.slice();
                      next[index] = raw.slice(-1);
                      setOtp(next);
                      if (next[index] && index < 5) boxes.current[index + 1]?.focus();
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 13, color: "#5b6b7e" }}>
                <span>{t("codeSent")}</span>
                {wait > 0 ? (
                  <span style={{ fontWeight: 800, color: "#1b60d8" }}>{t("resendIn", { time: clock })}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void sendCode()}
                    style={{ border: 0, background: "transparent", fontWeight: 800, color: "#1b60d8", padding: 0 }}
                  >
                    {t("resendOtp")}
                  </button>
                )}
              </div>
            </>
          )}
          {error ? <p style={{ color: "#ce3f45", fontSize: 13, margin: "10px 0 0" }}>{error}</p> : null}
          <button className="btnp" disabled={busy || (!sent && !/^[6-9]\d{9}$/.test(phone)) || (sent && otp.some((digit) => !digit))} style={{ marginTop: 18 }}>
            {sent ? t("verifyContinue") : t("sendOtp")}
          </button>
          <p style={{ fontSize: 13, color: "#5b6b7e", marginTop: 12, textAlign: "center", lineHeight: 1.5 }}>
            {t("onePhone")}
          </p>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 18, alignItems: "center" }}>
            <Icon name="shield" size={14} color="#0f7f4b" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#0f7f4b" }}>{t("numberDecides")}</span>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <I18nProvider guest>
      <Login />
    </I18nProvider>
  );
}

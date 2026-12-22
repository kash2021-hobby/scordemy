"use client";

import { Icon } from "../components/icons";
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

export default function LoginPage() {
  const router = useRouter();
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
        router.replace(homeForRole(user.role));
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
      setError(err instanceof Error ? err.message : "Could not send the code");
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
      writeCachedMe(session.user);
      router.replace(homeForRole(session.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify");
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
        <div className="login-mark">S</div>
        <div style={{ marginTop: "auto", position: "relative", zIndex: 1 }}>
          <h1>
            Scordemy
            <br />
            <span style={{ color: "#d6ecff" }}>Learn for Assam&apos;s government exams.</span>
          </h1>
          <p className="lead">Learn for Assam&apos;s government exams, in Assamese and English.</p>
        </div>
      </section>
      <section className="login-web-form">
        <form onSubmit={send}>
          <h2 className="form-title">Sign in</h2>
          <p className="form-sub">One login for students, teachers, counselors and admins. Your number decides what you can see.</p>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#5b6b7e", marginTop: 22 }}>Your phone number</div>
          <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 4 }}>No password. We send a 6-digit code.</div>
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
            <span>{sent ? "Code sent to your phone" : "Enter the 6-digit code"}</span>
            {sent ? (
              wait > 0 ? (
                <span style={{ fontWeight: 800, color: "#1b60d8" }}>Resend in {clock}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => void sendCode()}
                  style={{ border: 0, background: "transparent", fontWeight: 800, color: "#1b60d8", padding: 0 }}
                >
                  Resend
                </button>
              )
            ) : (
              <span />
            )}
          </div>
          {error ? <p style={{ color: "#ce3f45", fontSize: 13, margin: "10px 0 0" }}>{error}</p> : null}
          <button className="btnp" disabled={busy} style={{ marginTop: 18 }}>
            {sent ? "Verify & continue" : "Send code"}
          </button>
          <p style={{ fontSize: 13, color: "#5b6b7e", marginTop: 12, textAlign: "center", lineHeight: 1.5 }}>
            One phone, one account. Signing in on a new phone signs out the old one.
          </p>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 18, alignItems: "center" }}>
            <Icon name="shield" size={14} color="#0f7f4b" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#0f7f4b" }}>Your number decides what you can see</span>
          </div>
        </form>
      </section>
    </div>
  );
}

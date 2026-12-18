"use client";

import { colors } from "../lib/tokens";
import type { SendOtpResponse, VerifyOtpResponse } from "../lib/types";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { api, deviceFingerprint, homeForRole } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ role: string }>("/me")
      .then((user) => router.replace(homeForRole(user.role)))
      .catch(() => undefined);
  }, [router]);

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api<SendOtpResponse>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone, deviceFingerprint: deviceFingerprint() }),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code");
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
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
      router.replace(homeForRole(session.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <form
        onSubmit={sent ? verify : send}
        style={{ width: 380, background: colors.white, borderRadius: 20, padding: 28 }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 13,
            background: colors.blue,
            color: colors.white,
            display: "grid",
            placeItems: "center",
            fontWeight: 800,
          }}
        >
          S
        </div>
        <h1 style={{ fontSize: 22, margin: "16px 0 4px" }}>Scordemy</h1>
        <p style={{ margin: 0, color: colors.mut }}>
          Learn for Assam&apos;s government exams, in Assamese and English.
        </p>
        <label style={{ display: "block", marginTop: 22, fontWeight: 700, fontSize: 14 }}>
          Your phone number
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            inputMode="numeric"
            placeholder="98XXXXXXXX"
            style={{
              display: "block",
              width: "100%",
              marginTop: 8,
              height: 46,
              borderRadius: 12,
              border: `1.5px solid ${colors.blue}`,
              padding: "0 12px",
            }}
          />
        </label>
        <p style={{ color: colors.mut, fontSize: 13 }}>No password. We send a 6-digit code.</p>
        {sent ? (
          <div style={{ display: "flex", gap: 8 }}>
            {otp.map((digit, index) => (
              <input
                key={index}
                value={digit}
                inputMode="numeric"
                maxLength={1}
                onChange={(event) => {
                  const next = otp.slice();
                  next[index] = event.target.value.replace(/\D/g, "").slice(-1);
                  setOtp(next);
                  const sibling = event.target.nextElementSibling;
                  if (next[index] && sibling instanceof HTMLInputElement) sibling.focus();
                }}
                style={{
                  width: 44,
                  height: 50,
                  textAlign: "center",
                  borderRadius: 11,
                  border: `1.5px solid ${colors.line}`,
                  fontWeight: 700,
                }}
              />
            ))}
          </div>
        ) : null}
        {error ? <p style={{ color: colors.red }}>{error}</p> : null}
        <button
          disabled={busy}
          style={{
            marginTop: 16,
            width: "100%",
            height: 40,
            border: 0,
            borderRadius: 11,
            background: colors.blue,
            color: colors.white,
            fontWeight: 800,
          }}
        >
          {sent ? "Verify & continue" : "Send code"}
        </button>
        <p style={{ color: colors.mut2, fontSize: 12 }}>
          One phone, one account. Signing in on a new phone signs out the old one.
        </p>
      </form>
    </main>
  );
}

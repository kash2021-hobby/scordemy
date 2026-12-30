"use client";

import { api, logout, peekApi, readCachedMe } from "../../../lib/api";
import { fullDay, shortDay } from "../../../lib/i18n";
import { useI18n } from "../../../lib/i18n-context";
import { loginPathHere } from "../../../lib/links";
import { type Billing, type Me, firstName, initial } from "../../../lib/student";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type GrantPage = {
  data: Array<{ id: string; until: string; revokedAt: string | null }>;
};

type HistoryRow = {
  attemptId: string;
  mockId: string;
  title: string;
  score: number;
  percent: number | null;
  rank: number | null;
  submittedAt: string | null;
};

export default function StudentYouPage() {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  const [me, setMe] = useState<Me | null>(null);
  const [billing, setBilling] = useState<Billing | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [until, setUntil] = useState<string | null>(null);

  useEffect(() => {
    const cached = readCachedMe();
    if (cached?.role === "student") setMe(cached);
    const cachedBilling = peekApi<Billing>("/me/billing");
    if (cachedBilling) setBilling(cachedBilling);
    const cachedHistory = peekApi<HistoryRow[]>("/mocks/history");
    if (cachedHistory) setHistory(cachedHistory);
    const page = peekApi<GrantPage>("/me/grants");
    const live = page?.data.find((row) => !row.revokedAt && new Date(row.until) >= new Date());
    if (live) setUntil(live.until);

    api<Me>("/me")
      .then((user) => {
        if (user.role !== "student") router.replace("/");
        else setMe(user);
      })
      .catch(() => router.replace(loginPathHere()));
    api<Billing>("/me/billing")
      .then(setBilling)
      .catch(() => undefined);
    api<GrantPage>("/me/grants")
      .then((page) => {
        const live = page.data.find((row) => !row.revokedAt && new Date(row.until) >= new Date());
        setUntil(live?.until ?? null);
      })
      .catch(() => undefined);
    api<HistoryRow[]>("/mocks/history")
      .then(setHistory)
      .catch(() => setHistory([]));
  }, [router]);

  const days =
    until == null
      ? null
      : Math.max(
          0,
          Math.round(
            (new Date(`${new Date(until).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}T00:00:00+05:30`).getTime() -
              new Date(
                `${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}T00:00:00+05:30`,
              ).getTime()) /
              86400000,
          ),
        );

  return (
    <>
      <h1 className="stu-h">{t("navYou")}</h1>
      <div className="stu-hero" style={{ marginBottom: 16 }}>
        <div className="bloom b1" />
        <div className="bloom b2" />
        <div className="rel" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="av" style={{ width: 52, height: 52, fontSize: 20 }}>
            {me ? initial(me.name) : ""}
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>{me ? firstName(me.name) : "…"}</div>
            <div style={{ fontSize: 13, color: "#5b6b7e" }}>{me?.phone}</div>
          </div>
        </div>
      </div>
      <div className="stu-sec">
        <h3>{t("results")}</h3>
      </div>
      <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
        {history.length === 0 ? (
          <div style={{ fontSize: 13, color: "#5b6b7e" }}>{t("noResults")}</div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 140 }}>
              {history.map((row, index) => {
                const pct = row.percent ?? 0;
                return (
                  <div key={row.attemptId} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                    <b style={{ fontSize: 13 }}>{row.percent != null ? `${row.percent}%` : row.score}</b>
                    <div
                      title={`${row.title}: ${row.score}`}
                      style={{
                        width: "100%",
                        maxWidth: 46,
                        height: `${Math.max(8, pct)}%`,
                        background: index === history.length - 1 ? "#1b60d8" : "#e3eefd",
                        borderRadius: "8px 8px 3px 3px",
                      }}
                    />
                    <span style={{ fontSize: 11, color: "#5b6b7e", textAlign: "center", lineHeight: 1.2 }}>{row.title}</span>
                  </div>
                );
              })}
            </div>
            {history[history.length - 1]?.rank != null ? (
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 10, borderTop: "1px solid #ebf3f9", fontSize: 13 }}>
                <span style={{ color: "#5b6b7e" }}>{t("latestRank")}</span>
                <b>#{history[history.length - 1].rank}</b>
              </div>
            ) : null}
          </>
        )}
      </div>
      <div className="stu-sec">
        <h3>{t("access")}</h3>
      </div>
      <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <b style={{ fontSize: 14 }}>{billing?.batchName ?? (me?.plan === "paid" ? t("paid") : t("free"))}</b>
          {days !== null ? (
            <span className={`tinychip ${days < 8 ? "r" : ""}`} style={{ background: days < 8 ? undefined : "#ddf3e7", color: days < 8 ? undefined : "#0f7f4b" }}>
              {days} {t("daysLeft")}
            </span>
          ) : null}
        </div>
        <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 6 }}>
          {until
            ? `${t("accessUntil")} ${fullDay(lang, until)}`
            : t("noGrant")}
        </div>
      </div>
      <div className="stu-sec">
        <h3>{t("instalments")}</h3>
      </div>
      <div className="stu-card" style={{ padding: "4px 16px", marginBottom: 12 }}>
        {(billing?.instalments ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: "#5b6b7e", padding: "12px 0" }}>{t("noInstalments")}</div>
        ) : (
          (billing?.instalments ?? []).map((row, index) => (
            <div key={row.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderTop: index ? "1px solid #ebf3f9" : 0 }}>
              <div>
                <b style={{ fontSize: 14 }}>₹{row.amount.toLocaleString("en-IN")}</b>
                <div style={{ fontSize: 12, color: "#5b6b7e" }}>
                  {t("instalmentN", { n: index + 1 })} · {shortDay(lang, row.dueDate)}
                </div>
              </div>
              {row.status === "paid" ? (
                <span style={{ fontSize: 12, fontWeight: 800, color: "#0f7f4b" }}>{t("paid")}</span>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const link = await api<{ url: string }>("/me/billing/pay", {
                      method: "POST",
                      body: JSON.stringify({ instalmentId: row.id }),
                    });
                    window.open(link.url, "_blank", "noopener,noreferrer");
                  }}
                  style={{
                    height: 32,
                    padding: "0 13px",
                    border: 0,
                    borderRadius: 10,
                    background: "#e9a020",
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 12.5,
                  }}
                >
                  {t("payNow")}
                </button>
              )}
            </div>
          ))
        )}
      </div>
      <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "#5b6b7e", fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>
          {t("language")}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button type="button" className={lang === "en" ? "chip b" : "chip"} onClick={() => void setLang("en")}>
            {t("english")}
          </button>
          <button type="button" className={lang === "as" ? "chip b" : "chip"} onClick={() => void setLang("as")}>
            {t("assamese")}
          </button>
        </div>
      </div>
      <button
        type="button"
        className="btnp"
        style={{ height: 46, fontSize: 14.5, borderRadius: 14, maxWidth: 220 }}
        onClick={async () => {
          await logout().catch(() => undefined);
          router.replace("/");
        }}
      >
        {t("logout")}
      </button>
    </>
  );
}

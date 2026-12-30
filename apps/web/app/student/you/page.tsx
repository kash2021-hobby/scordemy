"use client";

import { api, logout, peekApi, readCachedMe } from "../../../lib/api";
import { useI18n } from "../../../lib/i18n-context";
import { type Billing, type Me, dueLabel, firstName, initial } from "../../../lib/student";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type GrantPage = {
  data: Array<{ id: string; until: string; revokedAt: string | null }>;
};

type HistoryRow = { attemptId: string; mockId: string; title: string; score: number; submittedAt: string | null };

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
      .catch(() => router.replace("/"));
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

  const maxScore = Math.max(1, ...history.map((row) => row.score));
  const days =
    until == null
      ? null
      : Math.max(
          0,
          Math.round(
            (new Date(`${until.slice(0, 10)}T00:00:00+05:30`).getTime() -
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
      <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "#5b6b7e", fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>
          {t("plan")}
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>{me ? (me.plan === "paid" ? t("paid") : t("free")) : "…"}</div>
        {until ? (
          <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 6 }}>
            {t("accessUntil")}{" "}
            {new Date(until).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" })}
            {days !== null ? ` · ${days} ${t("daysLeft")}` : ""}
          </div>
        ) : null}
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
      <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 12 }}>{t("results")}</div>
        {history.length === 0 ? (
          <div style={{ fontSize: 13, color: "#5b6b7e" }}>{t("noResults")}</div>
        ) : (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 88 }}>
            {history.map((row) => (
              <div key={row.attemptId} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div
                  title={`${row.title}: ${row.score}`}
                  style={{
                    width: "100%",
                    maxWidth: 28,
                    height: `${Math.max(8, (row.score / maxScore) * 72)}px`,
                    borderRadius: 6,
                    background: "#1b60d8",
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>{t("instalments")}</div>
        {(billing?.instalments ?? []).length === 0 ? (
          <div style={{ fontSize: 13, color: "#5b6b7e" }}>{t("noInstalments")}</div>
        ) : (
          (billing?.instalments ?? []).map((row) => (
            <div key={row.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid #ebf3f9" }}>
              <span style={{ fontSize: 13 }}>₹{row.amount.toLocaleString("en-IN")} · {dueLabel(row.dueDate)}</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: row.status === "paid" ? "#0f7f4b" : "#1b60d8" }}>{row.status}</span>
            </div>
          ))
        )}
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

"use client";

import { api, logout, peekApi, readCachedMe } from "../../../lib/api";
import { type Billing, type Me, dueLabel, firstName, initial } from "../../../lib/student";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type GrantPage = {
  data: Array<{ id: string; until: string; revokedAt: string | null }>;
};

export default function StudentYouPage() {
  const router = useRouter();
  const cachedMe = readCachedMe();
  const [me, setMe] = useState<Me | null>(cachedMe?.role === "student" ? cachedMe : null);
  const [billing, setBilling] = useState<Billing | null>(() => peekApi<Billing>("/me/billing"));
  const [until, setUntil] = useState<string | null>(() => {
    const page = peekApi<GrantPage>("/me/grants");
    const live = page?.data.find((row) => !row.revokedAt && new Date(row.until) >= new Date());
    return live?.until ?? null;
  });

  useEffect(() => {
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
  }, [router]);

  return (
    <>
      <h1 className="stu-h">You</h1>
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
        <div style={{ fontSize: 11, color: "#5b6b7e", fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>Plan</div>
        <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>{me ? (me.plan === "paid" ? "Paid" : "Free") : "…"}</div>
        {until ? (
          <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 6 }}>
            Access until {new Date(until).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" })}
          </div>
        ) : null}
      </div>
      {billing?.next ? (
        <div className="stu-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800 }}>Next instalment ₹{billing.next.amount.toLocaleString("en-IN")}</div>
          <div style={{ fontSize: 13, color: "#5b6b7e", marginTop: 4 }}>Due {dueLabel(billing.next.dueDate)}</div>
        </div>
      ) : null}
      <button
        type="button"
        className="btnp"
        style={{ height: 46, fontSize: 14.5, borderRadius: 14, maxWidth: 220 }}
        onClick={async () => {
          await logout().catch(() => undefined);
          router.replace("/");
        }}
      >
        Log out
      </button>
    </>
  );
}

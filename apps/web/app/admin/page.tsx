"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, peekApi } from "../../lib/api";

type Dashboard = {
  collectedToday: number;
  collectedYesterday: number;
  newPaidThisWeek: number;
  paidStudents: number;
  outstanding: number;
  belowThresholdMocks: number;
  activity: Array<{ day: string; logins: number }>;
  attention: Array<{ kind: string; title: string; detail: string; href: string }>;
};

function rupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<Dashboard | null>(() => peekApi<Dashboard>("/admin/dashboard"));
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  useEffect(() => {
    api<Dashboard>("/admin/dashboard")
      .then(setData)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the dashboard"));
  }, []);

  const peak = Math.max(1, ...(data?.activity.map((row) => row.logins) ?? [1]));
  const delta =
    data && data.collectedYesterday > 0
      ? Math.round(((data.collectedToday - data.collectedYesterday) / data.collectedYesterday) * 100)
      : null;

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Dashboard</h4>
          <div className="sub">Today · {today} · collected today, new paid this week, and below-threshold mocks</div>
        </div>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 12 }}>{error}</p> : null}
      <div className="kpis five">
        <div className="kpi">
          <div className="lb">Collected today</div>
          <b>{rupees(data?.collectedToday ?? 0)}</b>
          <div className="dl">{delta === null ? "vs yesterday" : `${delta}% vs yesterday`}</div>
        </div>
        <div className="kpi">
          <div className="lb">New paid this week</div>
          <b>{data?.newPaidThisWeek ?? 0}</b>
          <div className="dl">first payment this India week</div>
        </div>
        <Link href="/admin/students" className="kpi">
          <div className="lb">Paid students</div>
          <b>{data?.paidStudents ?? 0}</b>
          <div className="dl">open the paid list</div>
        </Link>
        <div className="kpi">
          <div className="lb">Outstanding</div>
          <b>{rupees(data?.outstanding ?? 0)}</b>
          <div className="dl amber">total fee minus payments</div>
        </div>
        <div className="kpi">
          <div className="lb">Below-threshold mocks</div>
          <b>{data?.belowThresholdMocks ?? 0}</b>
          <div className="dl amber">latest score under the mock pass mark</div>
        </div>
      </div>
      <div className="adm-cols">
        <div className="panel">
          <h5>Logins · 14 days</h5>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 140, padding: 12 }}>
            {(data?.activity ?? []).map((row, index, all) => (
              <div
                key={row.day}
                style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}
              >
                <div
                  style={{
                    width: "100%",
                    height: `${Math.max(6, (row.logins / peak) * 100)}%`,
                    background: index === all.length - 1 ? "#1b60d8" : "#e3eefd",
                    borderRadius: "6px 6px 2px 2px",
                  }}
                />
                <span style={{ fontSize: 11, color: "#8c99a9" }}>{row.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h5>Needs attention</h5>
          {(data?.attention ?? []).length === 0 ? (
            <div className="fieldrow">
              <span>Nothing waiting on money, access, mocks, or this week’s classes.</span>
            </div>
          ) : (
            data?.attention.map((row) => (
              <Link key={`${row.kind}-${row.detail}`} href={row.href} className="fieldrow">
                <span>
                  <b>{row.title}</b>
                  <div style={{ color: "#8c99a9" }}>{row.detail}</div>
                </span>
                <span>›</span>
              </Link>
            ))
          )}
        </div>
      </div>
    </>
  );
}

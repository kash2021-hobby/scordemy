"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, apiDownload, peekApi } from "../../../lib/api";

type Catalog = { batches: Array<{ id: string; name: string }> };

type Overview = {
  collectedToday: number;
  collectedYesterday: number;
  outstanding: number;
  outstandingStudents: number;
  overdueAmount: number;
  overdueStudents: number;
  recent: Array<{
    id: string;
    studentName: string;
    batchName: string;
    amount: number;
    mode: string;
    instalmentLabel: string;
    accessUntil: string | null;
  }>;
  focus: {
    studentName: string;
    totalFee: number;
    paid: number;
    nextAmount: number | null;
    nextDue: string | null;
  } | null;
};

type Summary = { expiring7d: number; reminders: number };

function rupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function daysLeft(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.ceil(ms / (24 * 60 * 60 * 1000));
}

export default function PaymentsPage() {
  const [overview, setOverview] = useState<Overview | null>(() => peekApi<Overview>("/admin/payments/overview"));
  const [summary, setSummary] = useState<Summary | null>(() => peekApi<Summary>("/admin/access/summary"));
  const [catalog, setCatalog] = useState<Catalog>(() => peekApi<Catalog>("/admin/catalog") ?? { batches: [] });
  const [phone, setPhone] = useState("9000000004");
  const [batchId, setBatchId] = useState("");
  const [amount, setAmount] = useState("1000");
  const [dueDate, setDueDate] = useState("2027-01-05");
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  useEffect(() => {
    Promise.all([
      api<Overview>("/admin/payments/overview"),
      api<Summary>("/admin/access/summary"),
      api<Catalog>("/admin/catalog"),
    ])
      .then(([nextOverview, nextSummary, nextCatalog]) => {
        setOverview(nextOverview);
        setSummary(nextSummary);
        setCatalog(nextCatalog);
        setBatchId((current) => current || nextCatalog.batches[0]?.id || "");
      })
      .catch(() => undefined);
  }, []);

  async function addInstalment(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await api("/admin/instalments", {
        method: "POST",
        body: JSON.stringify({ phone, batchId, amount: Number(amount), dueDate }),
      });
      const nextOverview = await api<Overview>("/admin/payments/overview");
      setOverview(nextOverview);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the instalment");
    }
  }

  const delta =
    overview && overview.collectedYesterday > 0
      ? Math.round(((overview.collectedToday - overview.collectedYesterday) / overview.collectedYesterday) * 100)
      : null;

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Payments</h4>
          <div className="sub">Today · {today} · Razorpay live</div>
        </div>
        <span style={{ flex: 1 }} />
        <button className="export-btn" type="button" onClick={() => void apiDownload("/admin/payments/export", "payments.csv")}>
          Export
        </button>
      </div>
      <div className="kpis">
        <div className="kpi">
          <div className="lb">Collected today</div>
          <b>{rupees(overview?.collectedToday ?? 0)}</b>
          <div className="dl">{delta === null ? "▲ 0% vs yesterday" : `▲ ${delta}% vs yesterday`}</div>
        </div>
        <div className="kpi">
          <div className="lb">Outstanding</div>
          <b>{rupees(overview?.outstanding ?? 0)}</b>
          <div className="dl amber">{overview?.outstandingStudents ?? 0} students</div>
        </div>
        <div className="kpi">
          <div className="lb">Overdue</div>
          <b>{rupees(overview?.overdueAmount ?? 0)}</b>
          <div className="dl amber">{overview?.overdueStudents ?? 0} students</div>
        </div>
        <div className="kpi">
          <div className="lb">Access expiring 7d</div>
          <b>{summary?.expiring7d ?? 0}</b>
          <div className="dl amber">reminders sent</div>
        </div>
      </div>
      <div className="panel">
        <h5>
          Recent payments
          <span style={{ fontWeight: 700, color: "#1b60d8", letterSpacing: 0, textTransform: "none", fontSize: 12 }}>
            Webhook auto-recorded
          </span>
        </h5>
        <table className="pt">
          <thead>
            <tr>
              <th>Student</th>
              <th>Batch</th>
              <th>Amount</th>
              <th>Mode</th>
              <th>Instalment</th>
              <th>Access until</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(overview?.recent ?? []).map((row) => {
              const left = row.accessUntil ? daysLeft(row.accessUntil) : null;
              return (
                <tr key={row.id}>
                  <td>
                    <b>{row.studentName}</b>
                  </td>
                  <td>{row.batchName}</td>
                  <td>
                    <b>{rupees(row.amount)}</b>
                  </td>
                  <td>{row.mode}</td>
                  <td>
                    <span className="tinychip o">{row.instalmentLabel}</span>
                  </td>
                  <td>
                    {left !== null && left <= 7 ? (
                      <span className="tinychip r">{left} days left</span>
                    ) : row.accessUntil ? (
                      dayLabel(row.accessUntil)
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>›</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="adm-cols">
        <div className="panel">
          <h5>Instalment plan · {overview?.focus?.studentName ?? "Student"}</h5>
          <div className="fieldrow">
            <span>Total fee</span>
            <div className="field">{rupees(overview?.focus?.totalFee ?? 0)}</div>
          </div>
          <div className="fieldrow">
            <span>Paid</span>
            <div className="field" style={{ color: "#0f7f4b" }}>
              {rupees(overview?.focus?.paid ?? 0)}
            </div>
          </div>
          <div className="fieldrow">
            <span>
              Next due
              {overview?.focus?.nextDue ? ` · ${dayLabel(overview.focus.nextDue)}` : ""}
            </span>
            <div className="field" style={{ color: "#7a4a00" }}>
              {overview?.focus?.nextAmount != null ? rupees(overview.focus.nextAmount) : "—"}
            </div>
          </div>
          <div className="fieldrow">
            <span>Reminder</span>
            <div className="toggle" />
          </div>
        </div>
        <div className="panel" style={{ padding: "9px 11px", background: "#f4fbf7", borderColor: "#cdebdc" }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: "#0a5c38",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            What the student sees
          </div>
          <div style={{ fontSize: 13, color: "#3e6b57", lineHeight: 1.55, marginTop: 4 }}>
            One card on Home: <b>“Next instalment ₹1,000 · due 5 Jan”</b> with a Pay button. The same line appears in
            the profile. No phone calls needed to know what is due.
          </div>
        </div>
      </div>
      <form className="panel" onSubmit={addInstalment}>
        <h5>Add instalment</h5>
        <div className="fieldrow">
          <span>Student phone</span>
          <input className="field" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </div>
        <div className="fieldrow">
          <span>Batch</span>
          <select className="field" value={batchId} onChange={(event) => setBatchId(event.target.value)}>
            {catalog.batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.name}
              </option>
            ))}
          </select>
        </div>
        <div className="fieldrow">
          <span>Amount</span>
          <input className="field" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </div>
        <div className="fieldrow">
          <span>Due date</span>
          <input className="field" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </div>
        <div className="fieldrow">
          <span>{error ?? "Admin sets each student’s instalment rows."}</span>
          <button className="grant-btn" type="submit">
            Add
          </button>
        </div>
      </form>
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, peekApi } from "../../../lib/api";

type Catalog = { batches: Array<{ id: string; name: string }> };

type StudentRow = {
  id: string;
  name: string | null;
  phone: string;
  district: string | null;
  plan: string;
  batchName: string | null;
  counselorName: string | null;
  totalFee: number;
  paid: number;
  outstanding: number;
  overdue: boolean;
  accessUntil: string | null;
  accessDaysLeft: number | null;
  lastLoginAt: string | null;
  loginDays30: number;
  completionPct: number;
  lastMock: { title: string; percent: number | null; rank: number | null } | null;
};

type StudentPage = {
  data: StudentRow[];
  page: number;
  pageSize: number;
  total: number;
};

function rupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

function ago(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" });
}

export default function StudentsPage() {
  const [catalog, setCatalog] = useState<Catalog>(() => peekApi<Catalog>("/admin/catalog") ?? { batches: [] });
  const [rows, setRows] = useState<StudentRow[]>(() => peekApi<StudentPage>("/admin/students?pageSize=50")?.data ?? []);
  const [q, setQ] = useState("");
  const [batchId, setBatchId] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const query = new URLSearchParams({ pageSize: "50" });
    if (q.trim()) query.set("q", q.trim());
    if (batchId) query.set("batchId", batchId);
    if (status) query.set("status", status);
    const [page, nextCatalog] = await Promise.all([
      api<StudentPage>(`/admin/students?${query.toString()}`),
      api<Catalog>("/admin/catalog"),
    ]);
    setRows(page.data);
    setCatalog(nextCatalog);
  }

  useEffect(() => {
    load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load paid students"));
  }, [batchId, status]);

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Paid students</h4>
          <div className="sub">Plan, access days left, outstanding amount, and login frequency</div>
        </div>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 12 }}>{error}</p> : null}
      <div className="panel">
        <h5>
          Filters
          <span style={{ display: "flex", gap: 6 }}>
            <input
              className="field"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Name or phone"
              onKeyDown={(event) => {
                if (event.key === "Enter") load().catch(() => undefined);
              }}
            />
            <select className="field" value={batchId} onChange={(event) => setBatchId(event.target.value)}>
              <option value="">All batches</option>
              {catalog.batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                </option>
              ))}
            </select>
            <select className="field" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All</option>
              <option value="outstanding">Outstanding</option>
              <option value="cleared">Cleared</option>
              <option value="expiring">Access under 14 days</option>
            </select>
            <button className="export-btn" type="button" onClick={() => load().catch(() => undefined)}>
              Search
            </button>
          </span>
        </h5>
        <table className="pt">
          <thead>
            <tr>
              <th>Student</th>
              <th>Batch</th>
              <th>Plan</th>
              <th>Payment</th>
              <th>Outstanding</th>
              <th>Access till</th>
              <th>Completion</th>
              <th>Last mock</th>
              <th>Last login</th>
              <th>Login days</th>
              <th>Counselor</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/students/${row.id}`}>
                    <b>{row.name ?? "Student"}</b>
                    <div style={{ color: "#8c99a9" }}>{row.district ?? row.phone}</div>
                  </Link>
                </td>
                <td>{row.batchName ?? "—"}</td>
                <td>
                  <span className="tinychip">{row.plan}</span>
                </td>
                <td>
                  {rupees(row.paid)} / {rupees(row.totalFee)}
                  <div className="bar" style={{ marginTop: 4 }}>
                    <i
                      style={{
                        width: `${row.totalFee ? Math.min(100, (row.paid / row.totalFee) * 100) : 0}%`,
                        background: "#0f7f4b",
                      }}
                    />
                  </div>
                </td>
                <td>
                  {row.outstanding ? (
                    <span className={`tinychip ${row.overdue ? "r" : "a"}`}>{rupees(row.outstanding)}</span>
                  ) : (
                    <span className="tinychip">Cleared</span>
                  )}
                </td>
                <td>
                  {row.accessUntil ? dayLabel(row.accessUntil) : "—"}{" "}
                  {row.accessDaysLeft != null && row.accessDaysLeft < 14 ? (
                    <span className="tinychip r">{row.accessDaysLeft}d</span>
                  ) : row.accessDaysLeft != null ? (
                    <span className="tinychip b">{row.accessDaysLeft}d left</span>
                  ) : null}
                </td>
                <td>
                  <span className="ring" style={{ ["--v" as string]: String(row.completionPct ?? 0) }}>
                    <i>{row.completionPct ?? 0}%</i>
                  </span>
                </td>
                <td>
                  {row.lastMock ? (
                    <>
                      {row.lastMock.percent != null ? `${row.lastMock.percent}%` : "—"}{" "}
                      {row.lastMock.rank != null ? <span style={{ color: "#8c99a9" }}>#{row.lastMock.rank}</span> : null}
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td>{ago(row.lastLoginAt)}</td>
                <td>{row.loginDays30} / 30</td>
                <td>{row.counselorName ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import { api, peekApi } from "../../../lib/api";

type AuditRow = {
  id: string;
  action: string;
  target: string;
  before: unknown;
  after: unknown;
  at: string;
  actor: { name: string | null; phone: string; role: string };
};

type AuditPage = {
  data: AuditRow[];
  page: number;
  pageSize: number;
  total: number;
};

function stamp(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" });
}

function jsonCell(value: unknown) {
  if (value == null) return "—";
  return JSON.stringify(value);
}

export default function AuditPage() {
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<AuditPage | null>(() => peekApi<AuditPage>("/admin/audit?page=1&pageSize=30"));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = new URLSearchParams({ page: String(page), pageSize: "30" });
    if (action.trim()) query.set("action", action.trim());
    api<AuditPage>(`/admin/audit?${query.toString()}`)
      .then((next) => {
        setResult(next);
        setError(null);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the audit log"));
  }, [action, page]);

  const pages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Audit log</h4>
          <div className="sub">Every staff write records who did it, before, and after</div>
        </div>
      </div>
      <div className="panel">
        <h5>
          Recent writes
          <input
            className="field"
            value={action}
            onChange={(event) => {
              setPage(1);
              setAction(event.target.value);
            }}
            placeholder="Filter by action"
            style={{ width: 200, height: 36, fontSize: 13 }}
          />
        </h5>
        {error ? <p style={{ color: "#ce3f45", fontSize: 12, padding: "8px 11px" }}>{error}</p> : null}
        <table className="pt">
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>Target</th>
              <th>Before</th>
              <th>After</th>
            </tr>
          </thead>
          <tbody>
            {result?.data.map((row) => (
              <tr key={row.id}>
                <td>{stamp(row.at)}</td>
                <td>
                  <b>{row.actor.name ?? row.actor.role}</b>
                  <div>{row.actor.phone}</div>
                </td>
                <td>{row.action}</td>
                <td>{row.target}</td>
                <td style={{ maxWidth: 180, wordBreak: "break-word" }}>{jsonCell(row.before)}</td>
                <td style={{ maxWidth: 180, wordBreak: "break-word" }}>{jsonCell(row.after)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: "flex", gap: 8, padding: "8px 11px", alignItems: "center" }}>
          <button className="export-btn" type="button" disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>
            Previous
          </button>
          <span style={{ fontSize: 13, color: "#5b6b7e" }}>
            Page {page} of {pages} · {result?.total ?? 0} writes
          </span>
          <button className="export-btn" type="button" disabled={page >= pages} onClick={() => setPage((n) => n + 1)}>
            Next
          </button>
        </div>
      </div>
    </>
  );
}

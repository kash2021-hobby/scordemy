"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, peekApi } from "../../../lib/api";

type Catalog = {
  batches: Array<{ id: string; name: string }>;
  courses: Array<{ id: string; name: string; batchId: string }>;
};

type GrantRow = {
  id: string;
  studentName: string | null;
  phone: string;
  scopeType: "batch" | "course";
  scopeId: string;
  until: string;
  reason: string | null;
  live: boolean;
};

export default function AccessPage() {
  const [catalog, setCatalog] = useState<Catalog>(
    () => peekApi<Catalog>("/admin/catalog") ?? { batches: [], courses: [] },
  );
  const [rows, setRows] = useState<GrantRow[]>(() => peekApi<{ data: GrantRow[] }>("/admin/access?pageSize=50")?.data ?? []);
  const [phone, setPhone] = useState("");
  const [scopeType, setScopeType] = useState<"batch" | "course">("batch");
  const [scopeId, setScopeId] = useState("");
  const [until, setUntil] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const [nextCatalog, list] = await Promise.all([
      api<Catalog>("/admin/catalog"),
      api<{ data: GrantRow[] }>("/admin/access?pageSize=50"),
    ]);
    setCatalog(nextCatalog);
    setRows(list.data);
    if (!scopeId && nextCatalog.batches[0]) setScopeId(nextCatalog.batches[0].id);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function grant(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await api("/admin/access", {
        method: "POST",
        body: JSON.stringify({
          phone,
          scopeType,
          scopeId,
          until: new Date(until).toISOString(),
          reason,
        }),
      });
      setPhone("");
      setReason("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not grant access");
    }
  }

  const scopes =
    scopeType === "batch"
      ? catalog.batches
      : catalog.courses.map((course) => ({
          id: course.id,
          name: `${course.name} · ${catalog.batches.find((batch) => batch.id === course.batchId)?.name ?? "Batch"}`,
        }));

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Access</h4>
          <div className="sub">Grant by batch or course until a date and time</div>
        </div>
      </div>
      <div className="panel">
        <h5>Grant access</h5>
        <form onSubmit={grant}>
          <div className="fieldrow">
            <span>Student</span>
            <input className="field" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="9000000005" />
          </div>
          <div className="fieldrow">
            <span>Course / Batch</span>
            <span style={{ display: "flex", gap: 6 }}>
              <select
                className="field"
                value={scopeType}
                onChange={(event) => {
                  const next = event.target.value as "batch" | "course";
                  setScopeType(next);
                  setScopeId(next === "batch" ? catalog.batches[0]?.id ?? "" : catalog.courses[0]?.id ?? "");
                }}
              >
                <option value="batch">Batch</option>
                <option value="course">Course</option>
              </select>
              <select className="field" value={scopeId} onChange={(event) => setScopeId(event.target.value)}>
                {scopes.map((scope) => (
                  <option key={scope.id} value={scope.id}>
                    {scope.name}
                  </option>
                ))}
              </select>
            </span>
          </div>
          <div className="fieldrow">
            <span>Valid until</span>
            <input className="field" type="datetime-local" value={until} onChange={(event) => setUntil(event.target.value)} />
          </div>
          <div className="fieldrow">
            <span>Reason</span>
            <input className="field" value={reason} onChange={(event) => setReason(event.target.value)} />
          </div>
          <div className="fieldrow">
            <span>{error ?? "Grants end on a date and time."}</span>
            <button className="grant-btn" type="submit">
              Grant access
            </button>
          </div>
        </form>
      </div>
      <div className="panel">
        <h5>Live and past grants</h5>
        <table className="pt">
          <thead>
            <tr>
              <th>Student</th>
              <th>Phone</th>
              <th>Scope</th>
              <th>Access until</th>
              <th>Reason</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <b>{row.studentName ?? "Student"}</b>
                </td>
                <td>{row.phone}</td>
                <td>{row.scopeType}</td>
                <td>
                  {new Date(row.until).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}
                  {row.live ? "" : " · ended"}
                </td>
                <td>{row.reason ?? "—"}</td>
                <td>
                  {row.live ? (
                    <button
                      className="export-btn"
                      type="button"
                      onClick={async () => {
                        await api(`/admin/access/${row.id}/revoke`, { method: "POST", body: JSON.stringify({}) });
                        await load();
                      }}
                    >
                      Revoke
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

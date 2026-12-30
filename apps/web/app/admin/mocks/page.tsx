"use client";

import Link from "next/link";
import { api, peekApi } from "../../../lib/api";
import { useEffect, useState } from "react";

type AdminMock = {
  id: string;
  title: string;
  general: boolean;
  minutes: number;
  questionCount: number;
  phase: "not-open" | "open" | "closed";
  courseName: string | null;
  passMark: number | null;
};

const PHASE: Record<AdminMock["phase"], string> = {
  "not-open": "Not open yet",
  open: "Open now",
  closed: "Closed",
};

export default function MocksPage() {
  const [rows, setRows] = useState<AdminMock[]>(() => peekApi<AdminMock[]>("/admin/mocks") ?? []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<AdminMock[]>("/admin/mocks")
      .then(setRows)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load mocks"));
  }, []);

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Mocks</h4>
          <div className="sub">Add a mock from the course timeline, then write its questions here</div>
        </div>
      </div>
      {error ? <p style={{ color: "#ce3f45", fontSize: 12 }}>{error}</p> : null}
      <div className="panel">
        <h5>Mock list</h5>
        {rows.length === 0 ? (
          <p style={{ fontSize: 13, color: "#5b6b7e", margin: 0 }}>No mocks on the timeline yet.</p>
        ) : (
          <table className="pt">
            <thead>
              <tr>
                <th>Mock</th>
                <th>Course</th>
                <th>Questions</th>
                <th>Duration</th>
                <th>Pass mark</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <b>{row.title}</b>
                  </td>
                  <td>{row.general ? "Weekly general" : (row.courseName ?? "—")}</td>
                  <td>{row.questionCount || <span className="tinychip a">None yet</span>}</td>
                  <td>{row.minutes} min</td>
                  <td>{row.passMark == null ? "—" : `${row.passMark}%`}</td>
                  <td>{PHASE[row.phase]}</td>
                  <td>
                    <Link className="grant-btn" href={`/admin/mocks/${row.id}`}>
                      {row.questionCount ? "Questions" : "Add questions"}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

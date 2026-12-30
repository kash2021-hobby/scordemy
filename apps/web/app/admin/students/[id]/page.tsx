"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, peekApi } from "../../../../lib/api";

type Profile = {
  id: string;
  name: string | null;
  phone: string;
  district: string | null;
  plan: string;
  joinedAt: string;
  batchName: string | null;
  counselorName: string | null;
  soldByName: string | null;
  totalFee: number;
  paid: number;
  outstanding: number;
  accessUntil: string | null;
  accessDaysLeft: number | null;
  lastLoginAt: string | null;
  loginDays30: number;
  averageSessionSeconds: number | null;
  completionPct: number;
  courses: Array<{ id: string; name: string; color: string; completionPct: number; done: number; videos: number }>;
  mocks: Array<{ attemptId: string; title: string; score: number; percent: number | null; rank: number | null }>;
  instalments: Array<{ id: string; amount: number; dueDate: string; status: string }>;
};

function sessionLabel(seconds: number | null) {
  if (seconds == null) return "—";
  if (seconds < 60) return `${seconds} s`;
  return `${Math.round(seconds / 60)} min`;
}

function rupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function stamp(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" });
}

function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function StudentProfilePage() {
  const params = useParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(() => peekApi<Profile>(`/admin/students/${params.id}`));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Profile>(`/admin/students/${params.id}`)
      .then(setProfile)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the student"));
  }, [params.id]);

  if (error) return <p style={{ color: "#ce3f45", fontSize: 12 }}>{error}</p>;
  if (!profile) return <div className="page-wait">Loading…</div>;

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>{profile.name ?? "Student"}</h4>
          <div className="sub">
            <Link href="/admin/students">Paid students</Link> · {profile.plan}
            {profile.batchName ? ` · ${profile.batchName}` : ""}
          </div>
        </div>
      </div>
      <div className="kpis five">
        <div className="kpi">
          <div className="lb">Last login</div>
          <b style={{ fontSize: 18 }}>{profile.lastLoginAt ? stamp(profile.lastLoginAt) : "Never"}</b>
        </div>
        <div className="kpi">
          <div className="lb">Login days</div>
          <b>{profile.loginDays30} / 30</b>
        </div>
        <div className="kpi">
          <div className="lb">Average session</div>
          <b>{sessionLabel(profile.averageSessionSeconds)}</b>
        </div>
        <div className="kpi">
          <div className="lb">Outstanding</div>
          <b>{rupees(profile.outstanding)}</b>
        </div>
        <div className="kpi">
          <div className="lb">Access days left</div>
          <b>{profile.accessDaysLeft ?? "—"}</b>
        </div>
      </div>
      <div className="adm-cols">
        <div className="panel">
          <h5>Identity</h5>
          <div className="fieldrow">
            <span>Phone</span>
            <b>{profile.phone}</b>
          </div>
          <div className="fieldrow">
            <span>District</span>
            <b>{profile.district ?? "—"}</b>
          </div>
          <div className="fieldrow">
            <span>Joined</span>
            <b>{dayLabel(profile.joinedAt)}</b>
          </div>
          <div className="fieldrow">
            <span>Plan</span>
            <b>{profile.plan}</b>
          </div>
        </div>
        <div className="panel">
          <h5>
            Access
            <Link href="/admin/access" className="export-btn">
              Manage
            </Link>
          </h5>
          <div className="fieldrow">
            <span>Batch</span>
            <b>{profile.batchName ?? "—"}</b>
          </div>
          <div className="fieldrow">
            <span>Valid till</span>
            <b>{profile.accessUntil ? stamp(profile.accessUntil) : "No live grant"}</b>
          </div>
          <div className="fieldrow">
            <span>Days left</span>
            <b>{profile.accessDaysLeft ?? "—"}</b>
          </div>
        </div>
      </div>
      <div className="panel">
        <h5>Course completion</h5>
        {profile.courses.length === 0 ? (
          <p style={{ fontSize: 13, color: "#5b6b7e", margin: 0 }}>No courses on this batch yet.</p>
        ) : (
          <div className="panel-body" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
            {profile.courses.map((course) => (
              <div key={course.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span className="ring" style={{ ["--v" as string]: String(course.completionPct), width: 52, height: 52 }}>
                  <i style={{ width: 40, height: 40 }}>{course.completionPct}%</i>
                </span>
                <div>
                  <b style={{ fontSize: 13 }}>{course.name}</b>
                  <div style={{ fontSize: 12, color: "#5b6b7e" }}>
                    {course.done} of {course.videos} videos
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="panel">
        <h5>Mock results</h5>
        {profile.mocks.length === 0 ? (
          <p style={{ fontSize: 13, color: "#5b6b7e", margin: 0 }}>No submitted mocks yet.</p>
        ) : (
          <div className="panel-body" style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 190 }}>
            {profile.mocks.map((row) => (
              <div key={row.attemptId} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                <b style={{ fontSize: 12 }}>{row.percent != null ? `${row.percent}%` : row.score}</b>
                <div style={{ width: "100%", maxWidth: 60, height: `${Math.max(8, row.percent ?? 8)}%`, background: "#1b60d8", borderRadius: "6px 6px 2px 2px" }} />
                <span style={{ fontSize: 11, color: "#5b6b7e", textAlign: "center" }}>{row.title}</span>
                {row.rank != null ? <span style={{ fontSize: 11, fontFamily: "var(--mono)" }}>#{row.rank}</span> : null}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="panel">
        <h5>Payments</h5>
        <div className="fieldrow">
          <span>Paid</span>
          <b>{rupees(profile.paid)}</b>
        </div>
        <div className="fieldrow">
          <span>Outstanding</span>
          <b>{rupees(profile.outstanding)}</b>
        </div>
        <div className="fieldrow">
          <span>Sold by</span>
          <b>{profile.soldByName ?? "—"}</b>
        </div>
        <div className="fieldrow">
          <span>Counselor</span>
          <b>{profile.counselorName ?? "—"}</b>
        </div>
        <table className="pt">
          <thead>
            <tr>
              <th>Due</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {profile.instalments.map((row, index) => (
              <tr key={row.id}>
                <td>
                  #{index + 1} · {row.dueDate}
                </td>
                <td>{rupees(row.amount)}</td>
                <td>
                  <span className={`tinychip ${row.status === "paid" ? "" : row.status === "overdue" ? "r" : "a"}`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

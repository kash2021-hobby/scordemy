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
  instalments: Array<{ id: string; amount: number; dueDate: string; status: string }>;
};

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
      <div className="kpis">
        <div className="kpi">
          <div className="lb">Last login</div>
          <b style={{ fontSize: 18 }}>{profile.lastLoginAt ? stamp(profile.lastLoginAt) : "Never"}</b>
        </div>
        <div className="kpi">
          <div className="lb">Login days</div>
          <b>{profile.loginDays30} / 30</b>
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

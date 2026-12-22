"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, peekApi } from "../../../lib/api";

type Role = "student" | "teacher" | "counselor" | "admin";

type StaffRow = {
  id: string;
  phone: string;
  name: string | null;
  role: Role;
  plan: string;
};

type StaffPage = {
  data: StaffRow[];
  page: number;
  pageSize: number;
  total: number;
};

const ROLES: Role[] = ["student", "teacher", "counselor", "admin"];

export default function StaffPage() {
  const [role, setRole] = useState<Role | "">("");
  const [rows, setRows] = useState<StaffRow[]>(() => peekApi<StaffPage>("/admin/staff?pageSize=50")?.data ?? []);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [nextRole, setNextRole] = useState<Role>("teacher");
  const [error, setError] = useState<string | null>(null);

  async function load(filter = role) {
    const query = new URLSearchParams({ pageSize: "50" });
    if (filter) query.set("role", filter);
    const page = await api<StaffPage>(`/admin/staff?${query.toString()}`);
    setRows(page.data);
  }

  useEffect(() => {
    load().catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load staff"));
  }, [role]);

  async function assign(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await api("/admin/staff", {
        method: "POST",
        body: JSON.stringify({ phone, role: nextRole, name: name.trim() || undefined }),
      });
      setPhone("");
      setName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not assign the role");
    }
  }

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Staff</h4>
          <div className="sub">Only an admin can assign student, teacher, counselor, or admin</div>
        </div>
      </div>
      <div className="panel">
        <h5>Assign a role</h5>
        <form onSubmit={assign}>
          <div className="fieldrow">
            <span>Phone</span>
            <input className="field" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="9000000005" />
          </div>
          <div className="fieldrow">
            <span>Name</span>
            <input className="field" value={name} onChange={(event) => setName(event.target.value)} placeholder="Optional" />
          </div>
          <div className="fieldrow">
            <span>Role</span>
            <select className="field" value={nextRole} onChange={(event) => setNextRole(event.target.value as Role)}>
              {ROLES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="fieldrow">
            <span>{error ?? "A new phone becomes a staff account on first login."}</span>
            <button className="grant-btn" type="submit">
              Save role
            </button>
          </div>
        </form>
      </div>
      <div className="panel">
        <h5>
          People
          <select
            className="field"
            value={role}
            onChange={(event) => setRole(event.target.value as Role | "")}
          >
            <option value="">All roles</option>
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </h5>
        <table className="pt">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Plan</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <b>{row.name ?? "—"}</b>
                </td>
                <td>{row.phone}</td>
                <td>{row.role}</td>
                <td>{row.plan}</td>
                <td>
                  <select
                    className="field"
                    value={row.role}
                    onChange={async (event) => {
                      setError(null);
                      try {
                        await api(`/admin/staff/${row.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ role: event.target.value }),
                        });
                        await load();
                      } catch (err) {
                        setError(err instanceof Error ? err.message : "Could not change the role");
                        await load();
                      }
                    }}
                  >
                    {ROLES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

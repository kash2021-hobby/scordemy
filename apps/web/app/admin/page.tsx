"use client";

import { colors } from "../../lib/tokens";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

const links = ["Dashboard", "Students", "Courses", "Payments"];

export default function AdminPage() {
  const router = useRouter();
  const [name, setName] = useState("Admin");

  useEffect(() => {
    api<{ name: string | null; role: string }>("/me")
      .then((user) => {
        if (user.role !== "admin") router.replace("/");
        setName(user.name ?? "Admin");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: 220, background: colors.blue, color: colors.white, padding: 18 }}>
        <strong>Scordemy</strong>
        <nav style={{ display: "grid", gap: 8, marginTop: 24 }}>
          {links.map((link) => (
            <span key={link} style={{ opacity: 0.9, fontSize: 14 }}>
              {link}
            </span>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, padding: 28 }}>
        <h1 style={{ marginTop: 0 }}>Admin console</h1>
        <p style={{ color: colors.mut }}>
          Signed in as {name}. Course builder, payments, and access grants are the next growth-and-ops
          features. This frame is empty on purpose.
        </p>
        <button
          onClick={async () => {
            await api("/auth/logout", { method: "POST", body: JSON.stringify({}) });
            router.replace("/");
          }}
          style={{ height: 36, borderRadius: 10, border: `1px solid ${colors.line}`, background: colors.white }}
        >
          Log out
        </button>
      </main>
    </div>
  );
}

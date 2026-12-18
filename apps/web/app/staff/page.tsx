"use client";

import { colors } from "../../lib/tokens";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function StaffPage() {
  const router = useRouter();
  const [line, setLine] = useState("Signed in");

  useEffect(() => {
    api<{ role: string; name: string | null }>("/me")
      .then((user) => setLine(`${user.name ?? "Staff"} · ${user.role}`))
      .catch(() => router.replace("/"));
  }, [router]);

  return (
    <main style={{ maxWidth: 560, margin: "48px auto", padding: 24 }}>
      <h1>Staff</h1>
      <p style={{ color: colors.mut }}>{line}</p>
      <p style={{ color: colors.mut }}>
        Teacher screens belong to the learning track. The counselor app is a later growth-and-ops screen.
      </p>
    </main>
  );
}

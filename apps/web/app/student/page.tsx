"use client";

import { colors } from "../../lib/tokens";
import { sampleIds, type CourseAccessResponse } from "../../lib/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function StudentPage() {
  const router = useRouter();
  const [detail, setDetail] = useState<string | null>(null);

  useEffect(() => {
    api<{ role: string }>("/me")
      .then((user) => {
        if (user.role !== "student") router.replace("/");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  return (
    <main style={{ maxWidth: 560, margin: "48px auto", padding: 24 }}>
      <h1>Student</h1>
      <p style={{ color: colors.mut }}>Student web shell. The learning track builds this.</p>
      <button
        onClick={async () => {
          try {
            const course = await api<CourseAccessResponse>(`/courses/${sampleIds.courseId}`);
            setDetail(`${course.name} · ${course.videos.length} video`);
          } catch (error) {
            setDetail(error instanceof Error ? error.message : "No access");
          }
        }}
        style={{
          height: 36,
          border: 0,
          borderRadius: 10,
          background: colors.blue,
          color: colors.white,
          fontWeight: 700,
        }}
      >
        Check sample course
      </button>
      {detail ? <p>{detail}</p> : null}
    </main>
  );
}

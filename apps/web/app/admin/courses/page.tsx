"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, peekApi } from "../../../lib/api";

type Catalog = {
  batches: Array<{ id: string; name: string }>;
  courses: Array<{ id: string; name: string; batchId: string }>;
};

export default function CoursesPage() {
  const [catalog, setCatalog] = useState<Catalog>(
    () => peekApi<Catalog>("/admin/catalog") ?? { batches: [], courses: [] },
  );

  useEffect(() => {
    api<Catalog>("/admin/catalog")
      .then(setCatalog)
      .catch(() => undefined);
  }, []);

  const batchName = (batchId: string) => catalog.batches.find((batch) => batch.id === batchId)?.name ?? "Batch";

  return (
    <>
      <div className="adm-h">
        <div>
          <h4>Courses</h4>
          <div className="sub">Open a course to build its timeline</div>
        </div>
      </div>
      <div className="panel">
        <h5>Courses</h5>
        <table className="pt">
          <thead>
            <tr>
              <th>Course</th>
              <th>Batch</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {catalog.courses.map((course) => (
              <tr key={course.id}>
                <td>
                  <b>{course.name}</b>
                </td>
                <td>{batchName(course.batchId)}</td>
                <td>
                  <Link className="grant-btn" href="/admin/timeline">
                    Timeline
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

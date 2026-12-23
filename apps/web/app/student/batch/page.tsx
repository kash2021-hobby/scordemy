"use client";

import { Icon } from "../../../components/icons";
import { api, peekApi } from "../../../lib/api";
import type { Timeline } from "../../../lib/student";
import { courseTitle } from "../../../lib/i18n";
import { useI18n } from "../../../lib/i18n-context";
import { sampleIds } from "../../../lib/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const KIND = {
  pdf: { color: "#0E7490", radius: 7, icon: "file" as const },
  mock: { color: "#7A4FD6", radius: 3, icon: "clip" as const },
  session: { color: "#C2410C", radius: 7, icon: "live" as const },
};

export default function StudentBatchPage() {
  const router = useRouter();
  const { lang, t } = useI18n();
  const [courseId, setCourseId] = useState<string>(sampleIds.courseId);
  const [timeline, setTimeline] = useState<Timeline | null>(() =>
    peekApi<Timeline>(`/courses/${sampleIds.courseId}/timeline`),
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Timeline>(`/courses/${courseId}/timeline`)
      .then((next) => {
        setTimeline(next);
        setError(null);
      })
      .catch((err: unknown) => {
        setTimeline(null);
        setError(err instanceof Error ? err.message : "No access");
      });
  }, [courseId]);

  function openPdf(fileId: string, title: string) {
    const query = new URLSearchParams({ fileId, title });
    router.push(`/student/notes?${query.toString()}`);
  }

  return (
    <>
      <h1 className="stu-h">{t("myBatch")}</h1>
      {error ? <p style={{ color: "#ce3f45", fontSize: 14 }}>{error}</p> : null}
      {timeline ? (
        <>
          <div className="stu-card" style={{ padding: 14, display: "flex", gap: 14, alignItems: "center", marginBottom: 16 }}>
            <div className="ring stu-ring" style={{ ["--v" as string]: timeline.course.completionPct }}>
              <i>{timeline.course.completionPct}%</i>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>{timeline.course.batchName}</div>
              <div style={{ fontSize: 17, fontWeight: 800, margin: "2px 0" }}>
                {courseTitle(lang, timeline.course.name, timeline.course.nameAs)}
              </div>
              <div style={{ fontSize: 12, color: "#5b6b7e" }}>
                {timeline.course.teacherName} · {timeline.course.videoCount} videos
              </div>
            </div>
          </div>
          <div className="stu-pills">
            {timeline.courses.map((course) => (
              <button
                key={course.id}
                type="button"
                className={course.id === timeline.course.id ? "on" : ""}
                onClick={() => setCourseId(course.id)}
              >
                {courseTitle(lang, course.name, course.nameAs)}
              </button>
            ))}
          </div>
          <div style={{ position: "relative", paddingLeft: 28 }}>
            <div style={{ position: "absolute", left: 11, top: 10, bottom: 10, width: 2, background: "#dce8f2" }} />
            {timeline.items.map((item) => {
              if (item.type === "video") {
                const locked = Boolean(item.locked);
                const done = Boolean(item.done);
                return (
                  <div key={item.id} style={{ position: "relative", marginBottom: 10 }}>
                    <div
                      style={{
                        position: "absolute",
                        left: -28,
                        top: 16,
                        width: 24,
                        height: 24,
                        borderRadius: 8,
                        background: locked ? "#ebf3f9" : done ? "#0f7f4b" : "#1b60d8",
                        color: locked ? "#8c99a9" : "#fff",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {done ? <Icon name="check" size={13} color="#fff" stroke={3} /> : locked ? <Icon name="lock" size={11} color="#8c99a9" /> : item.videoN}
                    </div>
                    {locked ? (
                      <div className="stu-card" style={{ padding: 14, opacity: 0.62 }}>
                        <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>
                          VIDEO {item.videoN} · {item.meta}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700, margin: "4px 0 10px" }}>{item.title}</div>
                        <span className="chip o" style={{ height: 22, fontSize: 12 }}>
                          <Icon name="lock" size={11} color="#5b6b7e" /> {item.lockReason ?? t("locked")}
                        </span>
                      </div>
                    ) : (
                      <Link
                        href={`/student/watch?courseId=${timeline.course.id}&videoId=${item.refId ?? item.id}`}
                        className="stu-card"
                        style={{ padding: 14, display: "block" }}
                      >
                        <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>
                          VIDEO {item.videoN} · {item.meta}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700, margin: "4px 0 10px" }}>{item.title}</div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <div className="bar" style={{ flex: 1 }}>
                            <i
                              style={{
                                width: `${item.progressPct ?? 0}%`,
                                background: done ? "#0f7f4b" : "#1b60d8",
                              }}
                            />
                          </div>
                          <span style={{ fontSize: 12, color: "#5b6b7e" }}>{item.progressPct ?? 0}%</span>
                        </div>
                      </Link>
                    )}
                  </div>
                );
              }
              const tone = KIND[item.type];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.type === "pdf" && item.fileId) openPdf(item.fileId, item.title);
                    if (item.type === "mock" && item.refId) router.push("/student/mocks");
                  }}
                  style={{
                    position: "relative",
                    marginBottom: 10,
                    display: "block",
                    width: "100%",
                    border: 0,
                    background: "transparent",
                    padding: 0,
                    textAlign: "left",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: -24,
                      top: 12,
                      width: 16,
                      height: 16,
                      background: "#fff",
                      border: `2.5px solid ${tone.color}`,
                      borderRadius: tone.radius,
                    }}
                  />
                  <div
                    style={{
                      padding: "10px 12px",
                      borderRadius: 14,
                      background: `${tone.color}0D`,
                      border: `1px dashed ${tone.color}55`,
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    <Icon name={tone.icon} size={17} color={tone.color} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: "#5b6b7e" }}>{item.meta}</div>
                    </div>
                    <Icon name="chevR" size={15} color="#8c99a9" />
                  </div>
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </>
  );
}

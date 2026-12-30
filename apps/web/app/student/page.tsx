"use client";

import { Icon } from "../../components/icons";
import { PromoCarousel, TrendingRow } from "../../components/home-extras";
import { api, peekApi, readCachedMe } from "../../lib/api";
import {
  type Billing,
  type GkChapter,
  type HomeContent,
  type Me,
  type MyCourses,
  type Timeline,
  firstName,
} from "../../lib/student";
import { type I18nKey, courseTitle, dayNumber, greetingKey, shortDay, shortMonth } from "../../lib/i18n";
import { useI18n } from "../../lib/i18n-context";
import { loginPathHere } from "../../lib/links";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function StudentHomePage() {
  const router = useRouter();
  const { lang, t } = useI18n();
  const [me, setMe] = useState<Me | null>(null);
  const [greeting, setGreeting] = useState<I18nKey | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [billing, setBilling] = useState<Billing | null>(null);
  const [gk, setGk] = useState<GkChapter[]>([]);
  const [streak, setStreak] = useState(0);
  const [home, setHome] = useState<HomeContent>({ promos: [], trending: [] });

  useEffect(() => {
    setGreeting(greetingKey());
    const cached = readCachedMe();
    if (cached?.role === "student") setMe(cached);
    const cachedCourse = peekApi<MyCourses>("/me/courses")?.defaultCourseId;
    const cachedTimeline = cachedCourse ? peekApi<Timeline>(`/courses/${cachedCourse}/timeline`) : null;
    if (cachedTimeline) setTimeline(cachedTimeline);
    const cachedHome = peekApi<HomeContent>("/me/home");
    if (cachedHome) setHome(cachedHome);
    const cachedBilling = peekApi<Billing>("/me/billing");
    if (cachedBilling) setBilling(cachedBilling);
    const cachedGk = peekApi<GkChapter[]>("/gk");
    if (cachedGk) setGk(cachedGk);
    const cachedStreak = peekApi<{ days: number }>("/me/streak");
    if (cachedStreak) setStreak(cachedStreak.days);

    api<Me>("/me")
      .then((user) => {
        if (user.role !== "student") router.replace("/");
        else setMe(user);
      })
      .catch(() => router.replace(loginPathHere()));
  }, [router]);

  useEffect(() => {
    api<Billing>("/me/billing")
      .then(setBilling)
      .catch(() => undefined);
    api<GkChapter[]>("/gk")
      .then(setGk)
      .catch(() => undefined);
    api<{ days: number }>("/me/streak")
      .then((row) => setStreak(row.days))
      .catch(() => undefined);
    api<HomeContent>("/me/home")
      .then(setHome)
      .catch(() => undefined);
    api<MyCourses>("/me/courses")
      .then((mine) => (mine.defaultCourseId ? api<Timeline>(`/courses/${mine.defaultCourseId}/timeline`) : null))
      .then(setTimeline)
      .catch(() => setTimeline(null));
  }, []);

  const continueItem =
    timeline?.items.find((item) => item.type === "video" && !item.locked && !item.done) ??
    timeline?.items.find((item) => item.type === "video" && !item.locked);
  const mocks = timeline?.items.filter((item) => item.type === "mock").length ?? 0;
  const today = gk[0];
  const todayStamp = today ? { d: dayNumber(today.date), m: shortMonth(lang, today.date).toUpperCase() } : null;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="stu-hero">
        <div className="bloom b1" />
        <div className="bloom b2" />
        <div className="rel">
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 14, color: "#5b6b7e", fontWeight: 600 }}>
              {greeting ? `${t(greeting)}, ` : ""}{me ? firstName(me.name) : "…"}
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-.02em", marginTop: 2 }}>
              {streak > 0 ? t("keepStreak") : t("continueBatch")}
            </div>
          </div>
          <div style={{ display: "flex", gap: 7, marginBottom: 16, flexWrap: "wrap" }}>
            {streak > 0 ? (
              <span className="chip g stu-chip">
                <Icon name="flame" size={12} color="#0f7f4b" stroke={2.4} /> {t("dayStreak", { n: streak })}
              </span>
            ) : null}
            {timeline ? (
              <span className="chip b stu-chip">
                <Icon name="layers" size={12} color="#1b60d8" /> {timeline.course.batchName}
              </span>
            ) : null}
          </div>
          <div className="lbl" style={{ fontSize: 11.5, marginBottom: 9 }}>
            {t("continueWhere")}
          </div>
          {continueItem && timeline ? (
            <Link
              href={
                continueItem.refId
                  ? `/student/watch?courseId=${timeline.course.id}&videoId=${continueItem.refId}`
                  : "/student/batch"
              }
              className="stu-card"
              style={{ padding: 11, display: "flex", gap: 12, alignItems: "center" }}
            >
              <div
                style={{
                  width: 78,
                  height: 56,
                  borderRadius: 13,
                  background: "linear-gradient(140deg,#4E9BF0,#2F7BE0)",
                  display: "grid",
                  placeItems: "center",
                  flex: "none",
                }}
              >
                <Icon name="play" size={17} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: "#5b6b7e" }}>
                  {courseTitle(lang, timeline.course.name, timeline.course.nameAs)} · {t("videoN", { n: continueItem.videoN ?? "" })}
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 800, margin: "2px 0 8px", letterSpacing: "-.01em" }}>
                  {continueItem.title}
                </div>
                <div className="bar">
                  <i style={{ width: `${continueItem.progressPct ?? 0}%`, background: "#1b60d8" }} />
                </div>
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 800,
                  color: "#1b60d8",
                  background: "#e3eefd",
                  borderRadius: 999,
                  padding: "3px 8px",
                }}
              >
                {continueItem.progressPct ?? 0}%
              </div>
            </Link>
          ) : (
            <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
              {timeline ? t("upToDate") : t("noAccess")}
            </div>
          )}
        </div>
      </div>
      {billing?.next ? (
        <div
          className="stu-card"
          style={{
            padding: "12px 13px",
            display: "flex",
            gap: 11,
            alignItems: "center",
            background: "linear-gradient(120deg,#EAF8F0,#F7FDF9)",
            borderColor: "#CDEBDC",
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: "#fff",
              border: "1px solid #CFEBDC",
              display: "grid",
              placeItems: "center",
              flex: "none",
            }}
          >
            <Icon name="cal" size={17} color="#0f7f4b" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: "#0B4A2E" }}>
              {t("nextInstalment")} ₹{billing.next.amount.toLocaleString("en-IN")}
            </div>
            <div style={{ fontSize: 12, color: "#3E6B57" }}>
              {t("dueOn", { date: shortDay(lang, billing.next.dueDate) })} · {t("keepsAccess")}
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              const link = await api<{ url: string }>("/me/billing/pay", {
                method: "POST",
                body: JSON.stringify({ instalmentId: billing.next?.id }),
              });
              window.open(link.url, "_blank", "noopener,noreferrer");
            }}
            style={{
              height: 32,
              padding: "0 13px",
              border: 0,
              borderRadius: 10,
              background: "#0f7f4b",
              color: "#fff",
              fontWeight: 800,
              fontSize: 12.5,
            }}
          >
            {t("pay")}
          </button>
        </div>
      ) : null}
      {home.promos.length > 0 ? (
        <div>
          <div className="stu-sec" style={{ marginTop: 4 }}>
            <h3>{t("startingSoon")}</h3>
          </div>
          <PromoCarousel items={home.promos} />
        </div>
      ) : null}
      {home.trending.length > 0 ? (
        <div>
          <div className="stu-sec" style={{ marginTop: 4 }}>
            <h3>{t("trending")}</h3>
          </div>
          <TrendingRow items={home.trending} />
        </div>
      ) : null}
      <div className="stu-tiles">
        <Link href="/student/gk" className="stu-card stu-tile">
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "#1A75BC18", display: "grid", placeItems: "center" }}>
            <Icon name="book" size={19} color="#1A75BC" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{t("gkToday")}</div>
            <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>{t("gkNew", { n: gk.length })}</div>
          </div>
        </Link>
        <Link href="/student/mocks" className="stu-card stu-tile">
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "#7A4FD618", display: "grid", placeItems: "center" }}>
            <Icon name="clip" size={19} color="#7A4FD6" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{t("mockTests")}</div>
            <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>{t("onTimeline", { n: mocks })}</div>
          </div>
        </Link>
        <Link href="/student/batch" className="stu-card stu-tile">
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "#C2410C18", display: "grid", placeItems: "center" }}>
            <Icon name="layers" size={19} color="#C2410C" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{t("myBatch")}</div>
            <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>
              {t(timeline?.courses.length === 1 ? "courseOne" : "courseMany", { n: timeline?.courses.length ?? 0 })}
            </div>
          </div>
        </Link>
        <div className="stu-card stu-tile">
          <div style={{ width: 38, height: 38, borderRadius: 12, background: "#15924A18", display: "grid", placeItems: "center" }}>
            <Icon name="help" size={19} color="#15924A" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{t("myDoubts")}</div>
            <div style={{ fontSize: 12, color: "#5b6b7e", marginTop: 3 }}>{t("doubtsSoon")}</div>
          </div>
        </div>
      </div>
      <div>
        <div className="stu-sec">
          <h3>{t("todayCa")}</h3>
          <Link href="/student/gk">{t("openBook")}</Link>
        </div>
        {today && todayStamp ? (
          <button
            type="button"
            className="stu-card"
            onClick={() => {
              if (!today.pdfId) return;
              const query = new URLSearchParams({
                fileId: today.pdfId,
                title: today.title,
                pages: String(today.pages),
                from: "gk",
                chapterId: today.id,
              });
              router.push(`/student/notes?${query.toString()}`);
            }}
            style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", width: "100%", textAlign: "left", border: 0 }}
          >
            <div style={{ width: 46, textAlign: "center", flex: "none" }}>
              <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{todayStamp.d}</div>
              <div style={{ fontSize: 12, color: "#5b6b7e", fontWeight: 700 }}>{todayStamp.m}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="chip b" style={{ height: 20, fontSize: 10.5 }}>
                {t("isNew")}
              </span>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 5 }}>{today.title}</div>
              <div style={{ fontSize: 12, color: "#5b6b7e" }}>{t("pagesCount", { n: today.pages })}</div>
            </div>
          </button>
        ) : (
          <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
            {t("noCa")}
          </div>
        )}
      </div>
      <div>
        <div className="stu-sec">
          <h3>{t("upNext")}</h3>
          <Link href="/student/batch">{t("myBatch")}</Link>
        </div>
        {(timeline?.items.filter((item) => item.type === "video" && !item.locked) ?? []).slice(0, 3).map((item) => (
          <Link
            key={item.id}
            href={
              item.refId
                ? `/student/watch?courseId=${timeline!.course.id}&videoId=${item.refId}`
                : "/student/batch"
            }
            className="stu-card"
            style={{ padding: 12, display: "flex", marginBottom: 8, gap: 10, alignItems: "center" }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, color: "#1b60d8" }}>V{item.videoN}</div>
            <div style={{ flex: 1, fontSize: 14, fontWeight: 700 }}>{item.title}</div>
            <div style={{ fontSize: 12, color: "#5b6b7e" }}>{item.progressPct ?? 0}%</div>
          </Link>
        ))}
      </div>
      {home.promos.length === 0 ? (
        <div>
          <div className="stu-sec">
            <h3>{t("offers")}</h3>
          </div>
          <div className="stu-card" style={{ padding: 16, fontSize: 14, color: "#5b6b7e" }}>
            {t("offersEmpty")}
          </div>
        </div>
      ) : null}
    </div>
  );
}

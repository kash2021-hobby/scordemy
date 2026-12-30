"use client";

import { useI18n } from "../lib/i18n-context";
import { courseTitle } from "../lib/i18n";
import type { HomeCard } from "../lib/student";
import { Icon } from "./icons";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const THEMES: Record<HomeCard["theme"], [string, string]> = {
  blue: ["#2F7BE0", "#5CB3F5"],
  sky: ["#1B60D8", "#63C4E8"],
  mint: ["#0F7F4B", "#3FC994"],
  teal: ["#0E6E7A", "#35BFB6"],
  indigo: ["#4A45B8", "#8A8BF2"],
  green: ["#0C6A42", "#5AC48C"],
};

const ROTATE_MS = 4200;
const GAP = 10;

function gradient(theme: HomeCard["theme"]) {
  const [from, to] = THEMES[theme];
  return `linear-gradient(140deg, ${from} 0%, ${to} 100%)`;
}

/** Opens a student screen in place, an outside page in a new tab, and nothing when there is no link. */
function CardLink({
  link,
  className,
  style,
  children,
}: {
  link: string | null;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  if (!link) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  if (link.startsWith("/")) {
    return (
      <Link href={link} className={className} style={style}>
        {children}
      </Link>
    );
  }
  return (
    <a href={link} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {children}
    </a>
  );
}

export function PromoCarousel({ items }: { items: HomeCard[] }) {
  const { lang, t } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);

  function cardStep() {
    const first = track.current?.firstElementChild;
    return first ? first.getBoundingClientRect().width + GAP : 0;
  }

  function jump(to: number) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollTo({ left: to * cardStep(), behavior: reduced ? "auto" : "smooth" });
  }

  // Moves on by itself, and waits while someone is pointing at it or using the keyboard.
  useEffect(() => {
    if (hold || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => jump((index + 1) % items.length), ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [hold, index, items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (items.length === 0) return null;
  return (
    <div
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div
        ref={track}
        className="stu-promo"
        onScroll={(event) => setIndex(Math.round(event.currentTarget.scrollLeft / Math.max(1, cardStep())))}
      >
        {items.map((item) => (
          <CardLink key={item.id} link={item.link} className="stu-promo-card" style={{ background: gradient(item.theme) }}>
            <span className="stu-promo-glow" />
            <span style={{ position: "relative", display: "block", width: "100%" }}>
              {item.kicker || item.badge ? (
                <span style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                  {item.kicker ? <span className="stu-promo-pill solid">{item.kicker}</span> : null}
                  {item.badge ? <span className="stu-promo-pill">{item.badge}</span> : null}
                </span>
              ) : null}
              <span style={{ display: "block", fontSize: 21, fontWeight: 800, letterSpacing: "-.02em", lineHeight: 1.2 }}>
                {courseTitle(lang, item.title, item.titleAs)}
              </span>
              {item.sub ? <span style={{ display: "block", fontSize: 13, opacity: 0.88, marginTop: 4 }}>{item.sub}</span> : null}
              <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 12, minHeight: 26 }}>
                <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.9 }}>{item.meta}</span>
                {item.link ? (
                  <span className="stu-promo-go">
                    <Icon name="chevR" size={14} color="#fff" stroke={2.6} />
                  </span>
                ) : null}
              </span>
            </span>
          </CardLink>
        ))}
      </div>
      {items.length > 1 ? (
        <div style={{ display: "flex", justifyContent: "center", gap: 2, marginTop: 6 }}>
          {items.map((item, at) => (
            <button
              key={item.id}
              type="button"
              aria-label={t("banner", { n: at + 1 })}
              aria-current={at === index}
              onClick={() => jump(at)}
              className="stu-promo-dot"
            >
              <i style={{ width: at === index ? 18 : 6, background: at === index ? "#1b60d8" : "#c4d5e4" }} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function TrendingRow({ items }: { items: HomeCard[] }) {
  const { lang } = useI18n();
  if (items.length === 0) return null;
  return (
    <div className="stu-trend">
      {items.map((item, at) => (
        <CardLink key={item.id} link={item.link} className="stu-card stu-trend-card">
          <span className="stu-trend-thumb" style={{ background: gradient(item.theme) }}>
            #{at + 1}
          </span>
          <span style={{ display: "block", fontSize: 14, fontWeight: 700, marginTop: 9 }}>
            {courseTitle(lang, item.title, item.titleAs)}
          </span>
          {item.meta ? <span style={{ display: "block", fontSize: 12, color: "#5b6b7e", marginTop: 2 }}>{item.meta}</span> : null}
        </CardLink>
      ))}
    </div>
  );
}

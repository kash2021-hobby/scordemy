"use client";

import Link from "next/link";
import { Icon, type IconName } from "./icons";

export type StudentTab = "home" | "journey" | "gk" | "mocks" | "you";

const TABS: Array<{ id: StudentTab; href: string; label: string; icon: IconName }> = [
  { id: "home", href: "/student", label: "Home", icon: "home" },
  { id: "journey", href: "/student/journey", label: "Journey", icon: "route" },
  { id: "gk", href: "/student/gk", label: "GK", icon: "book" },
  { id: "mocks", href: "/student/mocks", label: "Mocks", icon: "clip" },
  { id: "you", href: "/student/you", label: "You", icon: "user" },
];

export function PhoneFrame({
  tab,
  children,
}: {
  tab?: StudentTab | false;
  children: React.ReactNode;
}) {
  return (
    <div className="phone-stage">
      <div className="phone">
        <div className="p-isl" />
        <div className="p-scr">
          <div className="p-sb">
            <span>9:41</span>
            <span className="sbic">
              <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M1 7.5v1M4.6 5v3.5M8.2 2.6v5.9M11.8 1v7.5" />
              </svg>
              <svg width="13" height="10" viewBox="0 0 13 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M1 3.4a8 8 0 0 1 11 0M3.4 6a4.6 4.6 0 0 1 6.2 0M6.5 8.4h.01" />
              </svg>
              <b />
            </span>
          </div>
          <div className="p-scroll">{children}</div>
          {tab ? (
            <nav className="p-tab">
              {TABS.map((item) => (
                <Link key={item.id} href={item.href} className={tab === item.id ? "on" : ""}>
                  <Icon name={item.icon} size={14} stroke={2} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}

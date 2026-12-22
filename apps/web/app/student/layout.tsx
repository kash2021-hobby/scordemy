"use client";

import { Icon, type IconName } from "../../components/icons";
import { loadMe, logout } from "../../lib/api";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const NAV: Array<[string, string, IconName]> = [
  ["Home", "/student", "home"],
  ["My batch", "/student/batch", "layers"],
  ["GK & CA", "/student/gk", "book"],
  ["Mock tests", "/student/mocks", "clip"],
  ["Journey", "/student/journey", "route"],
  ["You", "/student/you", "user"],
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    loadMe()
      .then((user) => {
        if (user.role !== "student") router.replace("/");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  return (
    <div className="stu">
      <aside className="stu-side">
        <div className="brand">
          <span>S</span> Student
        </div>
        {NAV.map(([label, href, icon]) => (
          <Link
            key={href}
            href={href}
            prefetch
            className={pathname === href || (href !== "/student" && pathname.startsWith(`${href}/`)) ? "on" : ""}
          >
            <Icon name={icon} size={18} />
            {label}
          </Link>
        ))}
        <button
          type="button"
          className="logout"
          onClick={async () => {
            await logout().catch(() => undefined);
            router.replace("/");
          }}
        >
          <Icon name="logout" size={18} />
          Log out
        </button>
      </aside>
      <main className="stu-main">
        <div className="stu-wrap">{children}</div>
      </main>
    </div>
  );
}

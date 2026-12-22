"use client";

import { Icon, type IconName } from "../../components/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { loadMe, logout } from "../../lib/api";

const SIDE: Array<[string, Array<[string, string, IconName]>]> = [
  [
    "Money",
    [
      ["Dashboard", "/admin", "grid"],
      ["Paid students", "/admin/students", "users"],
      ["Payments", "/admin/payments", "money"],
      ["Access", "/admin/access", "key"],
      ["Staff", "/admin/staff", "users"],
      ["Audit", "/admin/audit", "clip"],
    ],
  ],
  [
    "Content",
    [
      ["Courses", "/admin/courses", "layers"],
      ["Timeline", "/admin/timeline", "edit"],
      ["Scheduler", "/admin/schedule", "cal"],
      ["GK / CA", "/admin/gk", "book"],
      ["Mocks", "/admin/mocks", "clip"],
    ],
  ],
  [
    "Growth",
    [
      ["Free users", "/admin/free-users", "chart"],
      ["Leads", "/admin/leads", "target"],
      ["Journey", "/admin/journey", "route"],
    ],
  ],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    loadMe()
      .then((user) => {
        if (user.role !== "admin") router.replace("/");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="brand">
          <span>S</span>Scordemy admin
        </div>
        {SIDE.map(([group, links]) => (
          <div key={group}>
            <h6>{group}</h6>
            {links.map(([label, href, icon]) => (
              <Link
                key={href}
                href={href}
                prefetch
                className={pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`)) ? "on" : ""}
              >
                <Icon name={icon} size={17} stroke={2} />
                {label}
              </Link>
            ))}
          </div>
        ))}
        <button
          type="button"
          className="logout"
          onClick={async () => {
            await logout().catch(() => undefined);
            router.replace("/");
          }}
        >
          <Icon name="logout" size={17} stroke={2} />
          Log out
        </button>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}

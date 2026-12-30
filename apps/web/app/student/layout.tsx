"use client";

import { Icon, type IconName } from "../../components/icons";
import { loadMe, logout } from "../../lib/api";
import { loginPathHere } from "../../lib/links";
import { needsProfile } from "../../lib/profile";
import { I18nProvider, useI18n } from "../../lib/i18n-context";
import type { I18nKey } from "../../lib/i18n";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const NAV: Array<[I18nKey, string, IconName]> = [
  ["navHome", "/student", "home"],
  ["navBatch", "/student/batch", "layers"],
  ["navGk", "/student/gk", "book"],
  ["navMocks", "/student/mocks", "clip"],
  ["navJourney", "/student/journey", "route"],
  ["navYou", "/student/you", "user"],
];

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();

  useEffect(() => {
    loadMe()
      .then((user) => {
        if (user.role !== "student") router.replace("/");
        // The login page asks a new student for a name and district.
        else if (needsProfile(user)) router.replace(loginPathHere());
      })
      .catch(() => router.replace(loginPathHere()));
  }, [router]);

  function active(href: string) {
    return pathname === href || (href !== "/student" && pathname.startsWith(`${href}/`));
  }

  return (
    <div className="stu">
      <aside className="stu-side">
        <div className="brand">
          <span>S</span> {t("student")}
        </div>
        {NAV.map(([key, href, icon]) => (
          <Link key={href} href={href} prefetch className={active(href) ? "on" : ""}>
            <Icon name={icon} size={18} />
            {t(key)}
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
          {t("logout")}
        </button>
      </aside>
      <main className="stu-main">
        <div className="stu-wrap">{children}</div>
      </main>
      <nav className="stu-bottom">
        {NAV.filter(([key]) => key !== "navJourney").map(([key, href, icon]) => (
          <Link key={href} href={href} className={active(href) ? "on" : ""}>
            <Icon name={icon} size={20} />
            {t(key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <Shell>{children}</Shell>
    </I18nProvider>
  );
}

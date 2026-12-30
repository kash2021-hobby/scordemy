export const HOME_THEMES = ["blue", "sky", "mint", "teal", "indigo", "green"] as const;
export type HomeTheme = (typeof HOME_THEMES)[number];

export type HomeItemRow = {
  id: string;
  kind: "promo" | "trending";
  title: string;
  titleAs: string | null;
  sub: string | null;
  kicker: string | null;
  badge: string | null;
  meta: string | null;
  theme: string;
  link: string | null;
  position: number;
  live: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
};

/**
 * A card may open an https page or a student screen. Anything else, such as a
 * `javascript:` link, is dropped so the card simply does not open.
 */
export function safeHomeLink(link: string | null): string | null {
  const value = link?.trim() ?? "";
  if (/[\s\\]/.test(value)) return null;
  if (/^https:\/\/[^/]/i.test(value)) return value;
  if (/^\/student(?:[/?]|$)/.test(value)) return value;
  return null;
}

export function isOnHome(row: Pick<HomeItemRow, "live" | "startsAt" | "endsAt">, now: Date): boolean {
  if (!row.live) return false;
  if (row.startsAt && row.startsAt.getTime() > now.getTime()) return false;
  if (row.endsAt && row.endsAt.getTime() <= now.getTime()) return false;
  return true;
}

function present(row: HomeItemRow) {
  const theme = (HOME_THEMES as readonly string[]).includes(row.theme) ? (row.theme as HomeTheme) : "blue";
  return {
    id: row.id,
    title: row.title,
    titleAs: row.titleAs,
    sub: row.sub,
    kicker: row.kicker,
    badge: row.badge,
    meta: row.meta,
    theme,
    link: safeHomeLink(row.link),
  };
}

export function homeSections(rows: HomeItemRow[], now: Date) {
  const shown = rows.filter((row) => isOnHome(row, now)).sort((a, b) => a.position - b.position);
  return {
    promos: shown.filter((row) => row.kind === "promo").map(present),
    trending: shown.filter((row) => row.kind === "trending").map(present),
  };
}

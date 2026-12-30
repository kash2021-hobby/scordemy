/**
 * The student page to open after login, or null.
 * Only paths inside /student are allowed, so a link can never send someone to another site.
 */
export function safeNext(raw: string | null | undefined): string | null {
  if (!raw || /[\s\\]/.test(raw)) return null;
  return /^\/student(?:[/?]|$)/.test(raw) ? raw : null;
}

/** The login page, remembering the student page that was asked for. */
export function loginPath(pathname: string, search = ""): string {
  const next = safeNext(`${pathname}${search}`);
  return next && next !== "/student" ? `/?next=${encodeURIComponent(next)}` : "/";
}

/** `loginPath` for the page that is open now. */
export function loginPathHere(): string {
  return loginPath(window.location.pathname, window.location.search);
}

import { loginPathHere } from "./links";
import type { ApiErrorBody } from "./types";

/** Passed on to the API server by the rewrite in next.config.ts. */
const API = "/api";

/** A signed file link, loaded through this site instead of straight from the API server. */
export function fileUrl(signed: string) {
  const { pathname, search } = new URL(signed);
  return `${API}${pathname}${search}`;
}

export function deviceFingerprint(): string {
  const key = "scordemy.device";
  const existing = localStorage.getItem(key);
  if (existing && existing.length >= 8) return existing;
  const created = crypto.randomUUID();
  localStorage.setItem(key, created);
  return created;
}

const ME_KEY = "scordemy.me";
const getCache = new Map<string, unknown>();

function isGet(init?: RequestInit) {
  return (init?.method ?? "GET").toUpperCase() === "GET" && !init?.body;
}

export function peekApi<T>(path: string): T | null {
  return getCache.has(path) ? (getCache.get(path) as T) : null;
}

export function clearApiCache() {
  getCache.clear();
}

export type SessionUser = {
  id: string;
  phone: string;
  name: string | null;
  district: string | null;
  role: string;
  plan: string;
  lang: string;
};

export function readCachedMe(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ME_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function writeCachedMe(user: SessionUser) {
  sessionStorage.setItem(ME_KEY, JSON.stringify(user));
}

export function clearCachedMe() {
  sessionStorage.removeItem(ME_KEY);
}

export async function loadMe(): Promise<SessionUser> {
  const user = await api<SessionUser>("/me");
  writeCachedMe(user);
  return user;
}

let renewing: Promise<boolean> | null = null;

/**
 * The access cookie lasts 15 minutes; the refresh cookie renews it.
 * True when renewed, false when the session is over. Throws when the server
 * cannot answer, so a dropped connection never signs anyone out.
 */
function renewSession(): Promise<boolean> {
  if (renewing) return renewing;
  const run = async (): Promise<boolean> => {
    const response = await fetch(`${API}/auth/refresh`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      credentials: "include",
    });
    if (response.ok) return true;
    if (response.status === 401) return false;
    throw new Error("Could not renew your session. Try again.");
  };
  // Each refresh token works once, so requests share a renewal and tabs take turns.
  const takeTurn = async (): Promise<boolean> =>
    navigator.locks ? await navigator.locks.request("scordemy.refresh", run) : await run();
  const renewal = takeTurn().finally(() => {
    renewing = null;
  });
  renewing = renewal;
  return renewal;
}

/** Fetch with the session cookies. Renews an expired session once and retries. */
async function request(path: string, init?: RequestInit): Promise<Response> {
  const send = () => fetch(`${API}${path}`, { ...init, credentials: "include" });
  const response = await send();
  if (response.status !== 401 || path.startsWith("/auth/")) return response;
  if (await renewSession()) return send();
  clearCachedMe();
  clearApiCache();
  if (window.location.pathname !== "/") window.location.assign(loginPathHere());
  return response;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("content-type", "application/json");
  const response = await request(path, { ...init, headers });
  const body = (await response.json()) as T | ApiErrorBody;
  if (!response.ok) {
    const error = body as ApiErrorBody;
    throw new Error(error.error?.message ?? "Request failed");
  }
  const result = body as T;
  if (isGet(init)) getCache.set(path, result);
  else getCache.clear();
  return result;
}

export async function apiUpload<T>(path: string, file: File): Promise<T> {
  const body = new FormData();
  body.append("file", file);
  const response = await request(path, { method: "POST", body });
  const parsed = (await response.json()) as T | ApiErrorBody;
  if (!response.ok) {
    const error = parsed as ApiErrorBody;
    throw new Error(error.error?.message ?? "Request failed");
  }
  getCache.clear();
  return parsed as T;
}

export async function apiDownload(path: string, filename: string) {
  const response = await request(path);
  if (!response.ok) throw new Error("Could not export");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function homeForRole(role: string): string {
  if (role === "admin") return "/admin";
  if (role === "student") return "/student";
  return "/staff";
}

export async function logout() {
  clearCachedMe();
  clearApiCache();
  await api("/auth/logout", { method: "POST", body: JSON.stringify({}) });
}

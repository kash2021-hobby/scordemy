import type { ApiErrorBody } from "./types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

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

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("content-type", "application/json");
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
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
  const response = await fetch(`${API}${path}`, {
    method: "POST",
    body,
    credentials: "include",
  });
  const parsed = (await response.json()) as T | ApiErrorBody;
  if (!response.ok) {
    const error = parsed as ApiErrorBody;
    throw new Error(error.error?.message ?? "Request failed");
  }
  getCache.clear();
  return parsed as T;
}

export async function apiDownload(path: string, filename: string) {
  const response = await fetch(`${API}${path}`, { credentials: "include" });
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

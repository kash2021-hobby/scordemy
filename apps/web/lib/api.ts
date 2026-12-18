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
  return body as T;
}

export function homeForRole(role: string): string {
  if (role === "admin") return "/admin";
  if (role === "student") return "/student";
  return "/staff";
}

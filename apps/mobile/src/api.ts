import type { ApiErrorBody } from "./types";
import Constants from "expo-constants";

function isLoopback(url: string) {
  return /:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url);
}

export function apiBase() {
  const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
  if (configured && !isLoopback(configured)) return configured;

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host && host !== "localhost" && host !== "127.0.0.1") {
    return `http://${host}:3001`;
  }
  return configured ?? "http://localhost:3001";
}

export function rewriteLocalApiUrl(url: string) {
  return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1):3001/, apiBase());
}

export async function api<T>(path: string, init?: RequestInit, token?: string | null): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("content-type", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);
  const base = apiBase();
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, { ...init, headers });
  } catch {
    throw new Error(`Could not reach the server at ${base}. Keep the phone on the same Wi-Fi as this computer.`);
  }
  const body = (await response.json()) as T | ApiErrorBody;
  if (!response.ok) {
    const error = body as ApiErrorBody;
    throw new Error(error.error?.message ?? "Request failed");
  }
  return body as T;
}

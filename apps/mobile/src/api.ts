import type { ApiErrorBody } from "./types";
import Constants from "expo-constants";
import { clearSession, currentAccessToken, readRefreshToken, saveSession } from "./session";

const REQUEST_TIMEOUT_MS = 30_000;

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

/** A signed file link on the address the app already uses, whatever address the server put in it. */
export function fileUrl(signed: string) {
  return signed.replace(/^https?:\/\/[^/]+/, apiBase());
}

let onExpired: (() => void) | null = null;

/** Called when the session is really over: signed out, or signed in on another phone. */
export function onSessionExpired(listener: (() => void) | null) {
  onExpired = listener;
}

async function send(path: string, init: RequestInit | undefined, headers: Headers) {
  const base = apiBase();
  // Android waits forever on a stalled mobile connection.
  const stalled = new AbortController();
  const timer = setTimeout(() => stalled.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${base}${path}`, { ...init, headers, signal: stalled.signal });
  } catch {
    if (stalled.signal.aborted) throw new Error("The connection is too slow. Try again.");
    throw new Error(
      __DEV__
        ? `Could not reach the server at ${base}. Keep the phone on the same Wi-Fi as this computer.`
        : "No connection. Check your internet and try again.",
    );
  } finally {
    clearTimeout(timer);
  }
}

let renewing: Promise<boolean> | null = null;

/**
 * The access token lasts 15 minutes; the refresh token renews it.
 * True when renewed, false when the session is over. Throws when the server
 * cannot answer, so a dropped connection never signs anyone out.
 */
function renewSession(stale: string): Promise<boolean> {
  const run = async () => {
    const latest = currentAccessToken();
    if (latest && latest !== stale) return true;
    const refreshToken = await readRefreshToken();
    if (!refreshToken) return false;
    const response = await send(
      "/auth/refresh",
      { method: "POST", body: JSON.stringify({ refreshToken }) },
      new Headers({ "content-type": "application/json" }),
    );
    if (response.status === 401) return false;
    if (!response.ok) throw new Error("Could not renew your session. Try again.");
    const session = (await response.json()) as { accessToken: string; refreshToken: string };
    // Signed out while this was in flight: do not bring the session back.
    if ((await readRefreshToken()) !== refreshToken) return false;
    await saveSession(session.accessToken, session.refreshToken);
    return true;
  };
  // Each refresh token works once, so requests share a renewal.
  renewing ??= run().finally(() => {
    renewing = null;
  });
  return renewing;
}

export async function api<T>(path: string, init?: RequestInit, token?: string | null): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set("content-type", "application/json");
  const access = token ? (currentAccessToken() ?? token) : null;
  if (access) headers.set("authorization", `Bearer ${access}`);
  let response = await send(path, init, headers);
  if (response.status === 401 && access) {
    if (await renewSession(access)) {
      headers.set("authorization", `Bearer ${currentAccessToken() ?? access}`);
      response = await send(path, init, headers);
    } else {
      await clearSession();
      onExpired?.();
    }
  }
  const body = (await response.json()) as T | ApiErrorBody;
  if (!response.ok) {
    const error = body as ApiErrorBody;
    throw new Error(error.error?.message ?? "Request failed");
  }
  return body as T;
}

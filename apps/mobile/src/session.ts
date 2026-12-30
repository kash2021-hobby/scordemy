import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const ACCESS = "scordemy.access";
const REFRESH = "scordemy.refresh";
const DEVICE = "scordemy.device";
const LANG = "scordemy.lang";

/** Latest access token. Screens hold the one from sign-in, which is renewed here. */
let current: string | null = null;

export function currentAccessToken() {
  return current;
}

async function readItem(key: string) {
  if (Platform.OS === "web") return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

async function writeItem(key: string, value: string) {
  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string) {
  if (Platform.OS === "web") {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function deviceFingerprint(): Promise<string> {
  const existing = await readItem(DEVICE);
  if (existing && existing.length >= 8) return existing;
  const created = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await writeItem(DEVICE, created);
  return created;
}

export async function saveSession(accessToken: string, refreshToken: string) {
  current = accessToken;
  await writeItem(ACCESS, accessToken);
  await writeItem(REFRESH, refreshToken);
}

export async function readAccessToken() {
  current = await readItem(ACCESS);
  return current;
}

export async function readLang(): Promise<"en" | "as"> {
  return (await readItem(LANG)) === "as" ? "as" : "en";
}

export async function saveLang(lang: "en" | "as") {
  await writeItem(LANG, lang);
}

export async function readRefreshToken() {
  return readItem(REFRESH);
}

export async function clearSession() {
  current = null;
  await deleteItem(ACCESS);
  await deleteItem(REFRESH);
}

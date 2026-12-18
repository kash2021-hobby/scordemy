import * as SecureStore from "expo-secure-store";

const ACCESS = "scordemy.access";
const REFRESH = "scordemy.refresh";
const DEVICE = "scordemy.device";

export async function deviceFingerprint(): Promise<string> {
  const existing = await SecureStore.getItemAsync(DEVICE);
  if (existing && existing.length >= 8) return existing;
  const created = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await SecureStore.setItemAsync(DEVICE, created);
  return created;
}

export async function saveSession(accessToken: string, refreshToken: string) {
  await SecureStore.setItemAsync(ACCESS, accessToken);
  await SecureStore.setItemAsync(REFRESH, refreshToken);
}

export async function readAccessToken() {
  return SecureStore.getItemAsync(ACCESS);
}

export async function readRefreshToken() {
  return SecureStore.getItemAsync(REFRESH);
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(ACCESS);
  await SecureStore.deleteItemAsync(REFRESH);
}

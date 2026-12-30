import type { Response } from "express";
import { isDeployed } from "../common/startup.logic";
import { ACCESS_TTL_SECONDS, REFRESH_TTL_MS } from "./otp.logic";

export function setAuthCookies(response: Response, accessToken: string, refreshToken: string) {
  const secure = isDeployed(process.env);
  response.cookie("access_token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: ACCESS_TTL_SECONDS * 1000,
    path: "/",
  });
  response.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: REFRESH_TTL_MS,
    path: "/",
  });
}

export function clearAuthCookies(response: Response) {
  response.clearCookie("access_token", { path: "/" });
  response.clearCookie("refresh_token", { path: "/" });
}

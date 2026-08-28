import type { NextRequest, NextResponse } from "next/server";
import type { AuthTokens } from "./contracts";

const ACCESS = "pavex_access";
const REFRESH = "pavex_refresh";
const options = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  priority: "high" as const,
};

export function readTokens(request: NextRequest) {
  return {
    accessToken: request.cookies.get(ACCESS)?.value,
    refreshToken: request.cookies.get(REFRESH)?.value,
  };
}
export function setTokens(response: NextResponse, tokens: AuthTokens) {
  response.cookies.set(ACCESS, tokens.accessToken, {
    ...options,
    maxAge: Math.max(60, Math.floor(tokens.expiresIn)),
  });
  response.cookies.set(REFRESH, tokens.refreshToken, {
    ...options,
    maxAge: 30 * 24 * 60 * 60,
  });
}
export function clearTokens(response: NextResponse) {
  response.cookies.set(ACCESS, "", { ...options, maxAge: 0 });
  response.cookies.set(REFRESH, "", { ...options, maxAge: 0 });
}

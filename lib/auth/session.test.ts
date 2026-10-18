import { NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { browserRequest } from "@/test/fake-gateway";

import {
  clearSessionCookies,
  readSessionTokens,
  setSessionCookies,
} from "./session";

describe("session cookies", () => {
  it("reads both tokens from the request cookies", () => {
    const request = browserRequest({ pavex_access: "a1", pavex_refresh: "r1" });

    expect(readSessionTokens(request)).toEqual({ accessToken: "a1", refreshToken: "r1" });
    expect(readSessionTokens(browserRequest())).toEqual({
      accessToken: undefined,
      refreshToken: undefined,
    });
  });

  it("sets both tokens as httpOnly, same-site cookies with their own lifetimes", () => {
    const response = NextResponse.json({});

    setSessionCookies(response, { accessToken: "a2", refreshToken: "r2" });

    expect(response.cookies.get("pavex_access")).toMatchObject({
      value: "a2",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60,
    });
    expect(response.cookies.get("pavex_refresh")).toMatchObject({
      value: "r2",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
  });

  it("clears both cookies by expiring them", () => {
    const response = NextResponse.json({});

    clearSessionCookies(response);

    for (const name of ["pavex_access", "pavex_refresh"]) {
      expect(response.cookies.get(name)).toMatchObject({ value: "", maxAge: 0, httpOnly: true });
    }
    expect(response.headers.getSetCookie()).toHaveLength(2);
  });

  it("marks the cookies Secure only in production", async () => {
    const development = NextResponse.json({});
    setSessionCookies(development, { accessToken: "a", refreshToken: "r" });
    expect(development.cookies.get("pavex_access")?.secure).toBe(false);

    vi.stubEnv("NODE_ENV", "production");
    vi.resetModules();
    const productionSession = await import("./session");
    const production = NextResponse.json({});
    productionSession.setSessionCookies(production, { accessToken: "a", refreshToken: "r" });

    expect(production.cookies.get("pavex_access")?.secure).toBe(true);
    expect(production.cookies.get("pavex_refresh")?.secure).toBe(true);
  });
});

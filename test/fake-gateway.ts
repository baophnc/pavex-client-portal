import { NextRequest } from "next/server";
import { vi } from "vitest";

export const API_BASE_URL = "http://gateway.test";

export type GatewayCall = {
  method: string;
  path: string;
  authorization: string | null;
  body: unknown;
};

type Handler = (call: GatewayCall) => Response | Promise<Response>;

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function currentUserBody(userId = "user-1") {
  return {
    userId,
    email: "shop@example.com",
    status: "ACTIVE",
    profileStatus: "COMPLETED",
    emailVerified: true,
    firstName: "Lan",
    lastName: "Nguyen",
    displayName: null,
    gender: "FEMALE",
    dateOfBirth: "1990-01-01",
    avatarUrl: null,
    roles: ["CUSTOMER"],
    permissions: [],
  };
}

/**
 * Replaces global fetch with a stand-in for the API gateway: each request is recorded and answered
 * by `handler`. Nothing leaves the process.
 */
export function stubGateway(handler: Handler) {
  vi.stubEnv("API_BASE_URL", API_BASE_URL);
  const calls: GatewayCall[] = [];

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    const headers = new Headers(init?.headers);
    const call: GatewayCall = {
      method: init?.method ?? "GET",
      path: url.pathname,
      authorization: headers.get("authorization"),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
    };
    calls.push(call);
    return handler(call);
  });

  vi.stubGlobal("fetch", fetchMock);
  return { calls, fetchMock };
}

export function browserRequest(cookies: Record<string, string> = {}) {
  const cookie = Object.entries(cookies)
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");

  return new NextRequest("http://localhost:3000/api/auth/me", {
    headers: cookie ? { cookie } : {},
  });
}

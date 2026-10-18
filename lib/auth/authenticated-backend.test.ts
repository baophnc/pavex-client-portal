import { NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  browserRequest,
  currentUserBody,
  json,
  stubGateway,
} from "@/test/fake-gateway";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "./authenticated-backend";
import { getCurrentUser } from "./backend";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const ROTATED = { accessToken: "access-2", refreshToken: "refresh-2" };

function expectSessionCleared(response: NextResponse) {
  expect(response.cookies.get("pavex_access")).toMatchObject({ value: "", maxAge: 0 });
  expect(response.cookies.get("pavex_refresh")).toMatchObject({ value: "", maxAge: 0 });
}

function expectSessionSet(response: NextResponse, tokens = ROTATED) {
  expect(response.cookies.get("pavex_access")?.value).toBe(tokens.accessToken);
  expect(response.cookies.get("pavex_refresh")?.value).toBe(tokens.refreshToken);
}

async function errorCode(response: NextResponse) {
  return ((await response.json()) as { error: { code: string } }).error.code;
}

describe("authenticatedBackendRequest", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("answers 401 and clears the session when there are no session cookies", async () => {
    const { fetchMock } = stubGateway(() => json({}));

    const result = await authenticatedBackendRequest(browserRequest(), "test", getCurrentUser);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(401);
    expect(await errorCode(result.response)).toBe("UNAUTHENTICATED");
    expectSessionCleared(result.response);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes the access token through and rotates nothing when it is accepted", async () => {
    const { calls } = stubGateway(() => json(currentUserBody()));

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(result).toMatchObject({ ok: true, rotatedTokens: null });
    expect(calls).toEqual([
      expect.objectContaining({ path: "/api/v1/auth/me", authorization: "Bearer access-1" }),
    ]);
  });

  it("refreshes first when only the refresh cookie is left, then sets the new cookies", async () => {
    const { calls } = stubGateway((call) =>
      call.path === "/api/v1/auth/refresh" ? json(ROTATED) : json(currentUserBody()),
    );

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(calls.map((call) => call.path)).toEqual(["/api/v1/auth/refresh", "/api/v1/auth/me"]);
    expect(calls[0]).toMatchObject({ method: "POST", body: { refreshToken: "refresh-1" } });
    expect(calls[1].authorization).toBe("Bearer access-2");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.rotatedTokens).toEqual(ROTATED);
    expectSessionSet(finalizeAuthenticatedResponse(NextResponse.json({}), result));
  });

  it("clears the session when the refresh cookie alone is rejected", async () => {
    stubGateway(() => json({}, 401));

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_refresh: "revoked" }),
      "test",
      getCurrentUser,
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(401);
    expectSessionCleared(result.response);
  });

  it.each([401, 403])(
    "refreshes and retries once when the access token gets %i",
    async (status) => {
      const { calls } = stubGateway((call) => {
        if (call.path === "/api/v1/auth/refresh") return json(ROTATED);
        return call.authorization === "Bearer access-1"
          ? json({}, status)
          : json(currentUserBody());
      });

      const result = await authenticatedBackendRequest(
        browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
        "test",
        getCurrentUser,
      );

      expect(calls.map((call) => [call.path, call.authorization])).toEqual([
        ["/api/v1/auth/me", "Bearer access-1"],
        ["/api/v1/auth/refresh", null],
        ["/api/v1/auth/me", "Bearer access-2"],
      ]);
      expect(result).toMatchObject({ ok: true, rotatedTokens: ROTATED });
    },
  );

  it("retries only once: a second 403 is returned with the rotated cookies kept", async () => {
    const { calls } = stubGateway((call) =>
      call.path === "/api/v1/auth/refresh" ? json(ROTATED) : json({}, 403),
    );

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(calls.filter((call) => call.path === "/api/v1/auth/me")).toHaveLength(2);
    expect(calls.filter((call) => call.path === "/api/v1/auth/refresh")).toHaveLength(1);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(403);
    expect(await errorCode(result.response)).toBe("FORBIDDEN");
    expectSessionSet(result.response);
  });

  it("clears the session on a 401 that survives the refresh", async () => {
    stubGateway((call) =>
      call.path === "/api/v1/auth/refresh" ? json(ROTATED) : json({}, 401),
    );

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(401);
    expectSessionCleared(result.response);
  });

  it("clears the session on a 401 whose refresh is rejected", async () => {
    const { calls } = stubGateway(() => json({}, 401));

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(calls.map((call) => call.path)).toEqual(["/api/v1/auth/me", "/api/v1/auth/refresh"]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(401);
    expectSessionCleared(result.response);
  });

  it("keeps the original 403 and the session when the refresh after it fails", async () => {
    stubGateway((call) =>
      call.path === "/api/v1/auth/refresh" ? json({}, 503) : json({}, 403),
    );

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(403);
    expect(result.response.cookies.getAll()).toEqual([]);
  });

  it("answers 503 without touching the session when the gateway is unreachable", async () => {
    stubGateway(() => {
      throw new TypeError("fetch failed");
    });

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_access: "access-1", pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(503);
    expect(await errorCode(result.response)).toBe("AUTH_SERVICE_UNAVAILABLE");
    expect(result.response.cookies.getAll()).toEqual([]);
  });

  it("lets mapFailure shape the error while still applying rotated cookies", async () => {
    stubGateway((call) => {
      if (call.path === "/api/v1/auth/refresh") return json(ROTATED);
      return json({}, 404);
    });

    const result = await authenticatedBackendRequest(
      browserRequest({ pavex_refresh: "refresh-1" }),
      "test",
      getCurrentUser,
      (failure) =>
        failure.status === 404 ? NextResponse.json({ mapped: true }, { status: 404 }) : null,
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(await result.response.json()).toEqual({ mapped: true });
    expectSessionSet(result.response);
  });
});

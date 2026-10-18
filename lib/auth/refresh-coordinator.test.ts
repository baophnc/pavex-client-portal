import { describe, expect, it, vi } from "vitest";

import {
  browserRequest,
  currentUserBody,
  type GatewayCall,
  json,
  stubGateway,
} from "@/test/fake-gateway";

import { authenticatedBackendRequest } from "./authenticated-backend";
import { getCurrentUser } from "./backend";
import { refreshSessionTokens } from "./refresh-coordinator";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const ROTATED = { accessToken: "access-2", refreshToken: "refresh-2" };

/** A gateway whose refresh answers only when the test says so, to keep callers overlapping. */
function stubSlowRefresh(answer: () => Response = () => json(ROTATED)) {
  let release!: () => void;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  const gateway = stubGateway(async (call) => {
    if (call.path === "/api/v1/auth/refresh") {
      await released;
      return answer();
    }
    return json(currentUserBody());
  });

  return { ...gateway, release };
}

function refreshCalls(calls: GatewayCall[]) {
  return calls.filter((call) => call.path === "/api/v1/auth/refresh");
}

describe("refreshSessionTokens", () => {
  it("gives parallel callers with the same refresh token one shared refresh", async () => {
    const { calls, release } = stubSlowRefresh();

    const pending = [
      refreshSessionTokens("refresh-1"),
      refreshSessionTokens("refresh-1"),
      refreshSessionTokens("refresh-1"),
    ];
    release();
    const results = await Promise.all(pending);

    expect(refreshCalls(calls)).toHaveLength(1);
    expect(new Set(pending).size).toBe(1);
    for (const result of results) {
      expect(result).toEqual({ ok: true, data: ROTATED });
    }
  });

  it("shares a failed refresh too, then lets the next attempt start fresh", async () => {
    const { calls, release } = stubSlowRefresh(() => json({}, 401));

    const pending = [refreshSessionTokens("refresh-1"), refreshSessionTokens("refresh-1")];
    release();
    const results = await Promise.all(pending);

    expect(refreshCalls(calls)).toHaveLength(1);
    expect(results.every((result) => !result.ok && result.status === 401)).toBe(true);

    await refreshSessionTokens("refresh-1");
    expect(refreshCalls(calls)).toHaveLength(2);
  });

  it("does not merge refreshes of different sessions", async () => {
    const { calls, release } = stubSlowRefresh();

    const pending = [refreshSessionTokens("refresh-a"), refreshSessionTokens("refresh-b")];
    release();
    await Promise.all(pending);

    expect(refreshCalls(calls).map((call) => call.body)).toEqual([
      { refreshToken: "refresh-a" },
      { refreshToken: "refresh-b" },
    ]);
  });

  it("starts a new refresh once the previous one has settled", async () => {
    const { calls } = stubGateway(() => json(ROTATED));

    await refreshSessionTokens("refresh-1");
    await refreshSessionTokens("refresh-1");

    expect(refreshCalls(calls)).toHaveLength(2);
  });

  it("keeps parallel BFF requests of one browser to a single refresh", async () => {
    const { calls, release } = stubSlowRefresh();
    const cookies = { pavex_refresh: "refresh-1" };

    const pending = Array.from({ length: 4 }, () =>
      authenticatedBackendRequest(browserRequest(cookies), "test", getCurrentUser),
    );
    // Let every request reach the refresh before the gateway answers it.
    await vi.waitFor(() => expect(refreshCalls(calls)).toHaveLength(1));
    await Promise.resolve();
    release();
    const results = await Promise.all(pending);

    expect(refreshCalls(calls)).toHaveLength(1);
    expect(calls.filter((call) => call.path === "/api/v1/auth/me")).toHaveLength(4);
    for (const result of results) {
      expect(result).toMatchObject({ ok: true, rotatedTokens: ROTATED });
    }
  });
});

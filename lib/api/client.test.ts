import { beforeEach, describe, expect, it, vi } from "vitest";

import { API_BASE_URL, json, stubGateway } from "@/test/fake-gateway";

import { ApiClientError, apiFetch } from "./client";

const incoming = vi.hoisted(() => ({ headers: new Headers() }));

vi.mock("next/headers", () => ({ headers: async () => incoming.headers }));

function sentHeaders(fetchMock: ReturnType<typeof stubGateway>["fetchMock"]) {
  return new Headers(fetchMock.mock.calls[0][1]?.headers);
}

describe("apiFetch", () => {
  beforeEach(() => {
    incoming.headers = new Headers();
  });

  it("calls the gateway under API_BASE_URL with JSON headers and no caching", async () => {
    const { fetchMock } = stubGateway(() => json({}));

    await apiFetch("/api/v1/auth/login", { method: "POST", body: "{}" });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe(`${API_BASE_URL}/api/v1/auth/login`);
    expect(init).toMatchObject({ method: "POST", cache: "no-store" });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(sentHeaders(fetchMock).get("accept")).toBe("application/json");
    expect(sentHeaders(fetchMock).get("content-type")).toBe("application/json");
  });

  it("leaves the content type of a multipart body to fetch", async () => {
    const { fetchMock } = stubGateway(() => json({}));
    const body = new FormData();
    body.append("file", new Blob(["x"]), "avatar.png");

    await apiFetch("/api/v1/auth/me/avatar", { method: "POST", body });

    expect(sentHeaders(fetchMock).has("content-type")).toBe(false);
  });

  it("forwards the browser's address chain for the gateway's rate limit", async () => {
    const { fetchMock } = stubGateway(() => json({}));
    incoming.headers = new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.2" });

    await apiFetch("/api/v1/tracking/PAVEX1");

    expect(sentHeaders(fetchMock).get("x-forwarded-for")).toBe("203.0.113.7, 10.0.0.2");
  });

  it("returns gateway error statuses to the caller instead of throwing", async () => {
    stubGateway(() => json({}, 401));

    const response = await apiFetch("/api/v1/auth/me");

    expect(response.status).toBe(401);
  });

  it("reports an unreachable gateway as ApiClientError 'unavailable'", async () => {
    stubGateway(() => {
      throw new TypeError("fetch failed");
    });

    await expect(apiFetch("/api/v1/auth/me")).rejects.toMatchObject({
      name: "ApiClientError",
      kind: "unavailable",
    });
  });

  it.each([
    ["missing", ""],
    ["not a URL", "gateway"],
    ["not HTTP", "ftp://gateway.test"],
  ])("refuses to call anything when API_BASE_URL is %s", async (_, value) => {
    const { fetchMock } = stubGateway(() => json({}));
    vi.stubEnv("API_BASE_URL", value);

    const error = await apiFetch("/api/v1/auth/me").catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ApiClientError);
    expect(error).toMatchObject({ kind: "configuration" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

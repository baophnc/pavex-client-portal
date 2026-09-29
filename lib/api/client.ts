import "server-only";

import { headers as incomingHeaders } from "next/headers";

const API_REQUEST_TIMEOUT_MS = 10_000;

/**
 * The gateway rate-limits by client IP. Every call from this server would otherwise share one key,
 * so the browser's address chain (as set by the ingress in front of Next.js) is passed on. The
 * gateway only trusts it when GATEWAY_TRUSTED_PROXIES lists this server's address.
 */
async function browserForwardedFor() {
  try {
    return (await incomingHeaders()).get("x-forwarded-for");
  } catch {
    // Outside a request (build time, scripts) there is no browser to forward.
    return null;
  }
}

export type ApiClientErrorKind =
  | "configuration"
  | "invalid-response"
  | "unavailable";

export class ApiClientError extends Error {
  constructor(
    public readonly kind: ApiClientErrorKind,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiClientError";
  }
}

function getApiBaseUrl() {
  const value = process.env.API_BASE_URL?.trim();

  if (!value) {
    throw new ApiClientError(
      "configuration",
      "API_BASE_URL is not configured.",
    );
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch (cause) {
    throw new ApiClientError(
      "configuration",
      "API_BASE_URL is not a valid URL.",
      { cause },
    );
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ApiClientError(
      "configuration",
      "API_BASE_URL must use HTTP or HTTPS.",
    );
  }

  return url;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const baseUrl = getApiBaseUrl();
  const url = new URL(path, baseUrl);
  const headers = new Headers(init.headers);

  headers.set("accept", "application/json");
  if (!headers.has("x-forwarded-for")) {
    const forwardedFor = await browserForwardedFor();
    if (forwardedFor) headers.set("x-forwarded-for", forwardedFor);
  }

  // Multipart bodies need fetch to set the content type with its boundary.
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body !== undefined && !isFormData && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      headers,
      signal: init.signal ?? AbortSignal.timeout(API_REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new ApiClientError(
      "unavailable",
      "The Kotlin API Gateway could not be reached.",
      { cause },
    );
  }
}

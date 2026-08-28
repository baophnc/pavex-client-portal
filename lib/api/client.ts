import "server-only";

const API_REQUEST_TIMEOUT_MS = 10_000;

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

  if (init.body !== undefined && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(API_REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new ApiClientError(
      "unavailable",
      "The Kotlin API Gateway could not be reached.",
      { cause },
    );
  }
}

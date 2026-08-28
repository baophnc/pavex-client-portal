const API_TIMEOUT_MS = 10_000;

export class ApiClientError extends Error {
  constructor(
    public readonly kind: "configuration" | "unavailable" | "invalid-response",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiClientError";
  }
}

function apiBaseUrl() {
  const configured = process.env.API_BASE_URL?.trim();
  if (!configured)
    throw new ApiClientError(
      "configuration",
      "API_BASE_URL is not configured.",
    );
  try {
    const url = new URL(configured);
    if (!["http:", "https:"].includes(url.protocol))
      throw new Error("Invalid protocol");
    return url;
  } catch (cause) {
    throw new ApiClientError(
      "configuration",
      "API_BASE_URL must be a valid HTTP(S) URL.",
      { cause },
    );
  }
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  headers.set("x-request-id", crypto.randomUUID());
  if (init.body !== undefined && !headers.has("content-type"))
    headers.set("content-type", "application/json");

  try {
    return await fetch(new URL(path, apiBaseUrl()), {
      ...init,
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
  } catch (cause) {
    if (cause instanceof ApiClientError) throw cause;
    throw new ApiClientError(
      "unavailable",
      "Kotlin API Gateway is unavailable.",
      { cause },
    );
  }
}

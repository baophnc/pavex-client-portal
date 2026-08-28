import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";
import {
  parsePublicHubPage,
  type PublicHubPage,
  type PublicHubType,
} from "@/lib/network/contracts";

type PublicHubSearch = {
  query?: string;
  provinceCode?: string;
  type?: PublicHubType;
  offset?: number;
  limit?: number;
};

function failureFrom(response: Response): BackendFailure {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

export async function searchPublicHubs(
  options: PublicHubSearch = {},
): Promise<BackendResult<PublicHubPage>> {
  const search = new URLSearchParams({
    offset: String(options.offset ?? 0),
    limit: String(options.limit ?? 24),
  });

  if (options.query) search.set("query", options.query);
  if (options.provinceCode) search.set("provinceCode", options.provinceCode);
  if (options.type) search.set("type", options.type);

  const response = await apiFetch(`/api/v1/network/hubs?${search}`);

  if (!response.ok) {
    return failureFrom(response);
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid hub directory data.",
      { cause },
    );
  }

  const page = parsePublicHubPage(payload);

  if (!page) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid hub directory data.",
    );
  }

  return { ok: true, data: page };
}

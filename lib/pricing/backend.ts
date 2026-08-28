import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendResult } from "@/lib/auth/backend";

import {
  type PricingQuote,
  type PricingQuoteInput,
  parsePricingQuote,
} from "./contracts";

export async function createPricingQuote(
  input: PricingQuoteInput,
): Promise<BackendResult<PricingQuote>> {
  const response = await apiFetch("/api/v1/pricing/quotes", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      retryAfter: response.headers.get("retry-after"),
    };
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid pricing data.",
      { cause },
    );
  }

  const quote = parsePricingQuote(payload);

  if (!quote) {
    throw new ApiClientError(
      "invalid-response",
      "The pricing response did not match the expected contract.",
    );
  }

  return { ok: true, data: quote };
}

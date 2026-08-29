import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";

import {
  type PricingQuote,
  type PricingQuoteInput,
  parsePricingQuote,
} from "./contracts";

type PricingBackendFailure = {
  ok: false;
  status: number;
  retryAfter: string | null;
  code: string | null;
  message: string | null;
};

export type PricingBackendResult =
  | {
      ok: true;
      data: PricingQuote;
    }
  | PricingBackendFailure;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseFailurePayload(value: unknown) {
  if (!isRecord(value)) return { code: null, message: null };

  const nested = isRecord(value.error) ? value.error : null;
  const code = nested?.code ?? value.code;
  const message = nested?.message ?? value.message;

  return {
    code: typeof code === "string" ? code : null,
    message: typeof message === "string" ? message : null,
  };
}

export async function createPricingQuote(
  input: PricingQuoteInput,
): Promise<PricingBackendResult> {
  const response = await apiFetch("/api/v1/pricing/quotes", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const failure = parseFailurePayload(payload);

    return {
      ok: false,
      status: response.status,
      retryAfter: response.headers.get("retry-after"),
      ...failure,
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

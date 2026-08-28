import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type MerchantProfile,
  type MerchantProfileInput,
  parseMerchantProfile,
} from "./contracts";

function bearer(accessToken: string) {
  return { authorization: `Bearer ${accessToken}` };
}

function failureFrom(response: Response): BackendFailure {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

async function profileFrom(response: Response) {
  let payload: unknown;

  try {
    payload = await response.json();
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid merchant data.",
      { cause },
    );
  }

  const profile = parseMerchantProfile(payload);

  if (!profile) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid merchant data.",
    );
  }

  return profile;
}

export async function getMerchantProfile(
  accessToken: string,
): Promise<BackendResult<MerchantProfile>> {
  const response = await apiFetch("/api/v1/merchants/me/profile", {
    headers: bearer(accessToken),
  });

  return response.ok
    ? { ok: true, data: await profileFrom(response) }
    : failureFrom(response);
}

async function saveMerchantProfile(
  accessToken: string,
  method: "POST" | "PUT",
  input: MerchantProfileInput,
): Promise<BackendResult<MerchantProfile>> {
  const response = await apiFetch("/api/v1/merchants/me/profile", {
    method,
    headers: bearer(accessToken),
    body: JSON.stringify(input),
  });

  return response.ok
    ? { ok: true, data: await profileFrom(response) }
    : failureFrom(response);
}

export function createMerchantProfile(
  accessToken: string,
  input: MerchantProfileInput,
) {
  return saveMerchantProfile(accessToken, "POST", input);
}

export function updateMerchantProfile(
  accessToken: string,
  input: MerchantProfileInput,
) {
  return saveMerchantProfile(accessToken, "PUT", input);
}

export async function submitMerchantVerification(
  accessToken: string,
): Promise<BackendResult<MerchantProfile>> {
  const response = await apiFetch(
    "/api/v1/merchants/me/profile/submit-verification",
    {
      method: "POST",
      headers: bearer(accessToken),
    },
  );

  return response.ok
    ? { ok: true, data: await profileFrom(response) }
    : failureFrom(response);
}

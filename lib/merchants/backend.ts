import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type MerchantPickupAddress,
  type MerchantPickupAddressInput,
  type MerchantProfile,
  type MerchantProfileInput,
  parseMerchantProfile,
  parseMerchantPickupAddress,
  parseMerchantPickupAddresses,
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

export async function getMerchantPickupAddresses(
  accessToken: string,
): Promise<BackendResult<MerchantPickupAddress[]>> {
  const response = await apiFetch(
    "/api/v1/merchants/me/pickup-addresses",
    { headers: bearer(accessToken) },
  );

  if (!response.ok) {
    return failureFrom(response);
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid pickup address data.",
      { cause },
    );
  }

  const addresses = parseMerchantPickupAddresses(payload);

  if (!addresses) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid pickup address data.",
    );
  }

  return { ok: true as const, data: addresses };
}


async function pickupAddressFrom(response: Response): Promise<MerchantPickupAddress> {
  let payload: unknown;

  try {
    payload = await response.json();
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid pickup address data.",
      { cause },
    );
  }

  const address = parseMerchantPickupAddress(payload);

  if (!address) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid pickup address data.",
    );
  }

  return address;
}

export async function createMerchantPickupAddress(
  accessToken: string,
  input: MerchantPickupAddressInput,
): Promise<BackendResult<MerchantPickupAddress>> {
  const response = await apiFetch("/api/v1/merchants/me/pickup-addresses", {
    method: "POST",
    headers: bearer(accessToken),
    body: JSON.stringify(input),
  });

  return response.ok
    ? { ok: true, data: await pickupAddressFrom(response) }
    : failureFrom(response);
}

export async function updateMerchantPickupAddress(
  accessToken: string,
  addressId: string,
  input: MerchantPickupAddressInput,
): Promise<BackendResult<MerchantPickupAddress>> {
  const response = await apiFetch(
    `/api/v1/merchants/me/pickup-addresses/${encodeURIComponent(addressId)}`,
    {
      method: "PUT",
      headers: bearer(accessToken),
      body: JSON.stringify(input),
    },
  );

  return response.ok
    ? { ok: true, data: await pickupAddressFrom(response) }
    : failureFrom(response);
}

async function emptyPickupAddressMutation(
  accessToken: string,
  path: string,
  method: "DELETE" | "PATCH",
): Promise<BackendResult<null>> {
  const response = await apiFetch(path, {
    method,
    headers: bearer(accessToken),
  });

  return response.ok ? { ok: true, data: null } : failureFrom(response);
}

export function deleteMerchantPickupAddress(
  accessToken: string,
  addressId: string,
) {
  return emptyPickupAddressMutation(
    accessToken,
    `/api/v1/merchants/me/pickup-addresses/${encodeURIComponent(addressId)}`,
    "DELETE",
  );
}

export function setDefaultMerchantPickupAddress(
  accessToken: string,
  addressId: string,
) {
  return emptyPickupAddressMutation(
    accessToken,
    `/api/v1/merchants/me/pickup-addresses/${encodeURIComponent(addressId)}/default`,
    "PATCH",
  );
}

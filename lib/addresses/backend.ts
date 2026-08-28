import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type AddressInput,
  type CreateAddressInput,
  type Province,
  type UserAddress,
  type Ward,
  parseCreatedUserAddress,
  parseProvinces,
  parseUserAddress,
  parseUserAddresses,
  parseWards,
} from "./contracts";

async function readJson(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid address data.",
      { cause },
    );
  }
}

function failureFrom(response: Response): BackendFailure {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

function bearer(accessToken: string) {
  return { authorization: `Bearer ${accessToken}` };
}

export async function getUserAddresses(
  accessToken: string,
): Promise<BackendResult<UserAddress[]>> {
  const response = await apiFetch("/api/v1/partners/me/addresses", {
    headers: bearer(accessToken),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const addresses = parseUserAddresses(await readJson(response));

  if (!addresses) {
    throw new ApiClientError("invalid-response", "Invalid address list response.");
  }

  return { ok: true, data: addresses };
}

export async function getUserAddress(
  accessToken: string,
  addressId: string,
): Promise<BackendResult<UserAddress>> {
  const response = await apiFetch(
    `/api/v1/partners/me/addresses/${encodeURIComponent(addressId)}`,
    { headers: bearer(accessToken) },
  );

  if (!response.ok) {
    return failureFrom(response);
  }

  const address = parseUserAddress(await readJson(response));

  if (!address) {
    throw new ApiClientError("invalid-response", "Invalid address response.");
  }

  return { ok: true, data: address };
}

export async function createUserAddress(
  accessToken: string,
  input: CreateAddressInput,
): Promise<BackendResult<UserAddress>> {
  const response = await apiFetch("/api/v1/partners/me/addresses", {
    method: "POST",
    headers: bearer(accessToken),
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const address = parseCreatedUserAddress(await readJson(response));

  if (!address) {
    throw new ApiClientError(
      "invalid-response",
      "Invalid created address response.",
    );
  }

  return { ok: true, data: address };
}

export async function updateUserAddress(
  accessToken: string,
  addressId: string,
  input: AddressInput,
): Promise<BackendResult<UserAddress>> {
  const response = await apiFetch(
    `/api/v1/partners/me/addresses/${encodeURIComponent(addressId)}`,
    {
      method: "PUT",
      headers: bearer(accessToken),
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) {
    return failureFrom(response);
  }

  const address = parseUserAddress(await readJson(response));

  if (!address) {
    throw new ApiClientError("invalid-response", "Invalid updated address response.");
  }

  return { ok: true, data: address };
}

async function emptyAddressMutation(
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

export function deleteUserAddress(accessToken: string, addressId: string) {
  return emptyAddressMutation(
    accessToken,
    `/api/v1/partners/me/addresses/${encodeURIComponent(addressId)}`,
    "DELETE",
  );
}

export function setDefaultUserAddress(accessToken: string, addressId: string) {
  return emptyAddressMutation(
    accessToken,
    `/api/v1/partners/me/addresses/${encodeURIComponent(addressId)}/default`,
    "PATCH",
  );
}

export async function getProvinces(): Promise<BackendResult<Province[]>> {
  const response = await apiFetch("/api/v1/locations/provinces");

  if (!response.ok) {
    return failureFrom(response);
  }

  const provinces = parseProvinces(await readJson(response));

  if (!provinces) {
    throw new ApiClientError("invalid-response", "Invalid province response.");
  }

  return { ok: true, data: provinces };
}

export async function getWardsByProvince(
  provinceCode: string,
): Promise<BackendResult<Ward[]>> {
  const response = await apiFetch(
    `/api/v1/locations/provinces/${encodeURIComponent(provinceCode)}/wards`,
  );

  if (!response.ok) {
    return failureFrom(response);
  }

  const wards = parseWards(await readJson(response));

  if (!wards) {
    throw new ApiClientError("invalid-response", "Invalid ward response.");
  }

  return { ok: true, data: wards };
}

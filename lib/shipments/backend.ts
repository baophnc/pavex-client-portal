import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type CreateShipmentInput,
  type PublicTracking,
  type Shipment,
  type ShipmentCreated,
  type ShipmentPage,
  type ShipmentStatus,
  parsePublicTracking,
  parseShipment,
  parseShipmentCreated,
  parseShipmentPage,
} from "./contracts";

async function readJson(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid shipment data.",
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

export async function getPublicTracking(
  code: string,
): Promise<BackendResult<PublicTracking>> {
  const response = await apiFetch(
    `/api/v1/tracking/${encodeURIComponent(code)}`,
  );

  if (!response.ok) return failureFrom(response);
  const tracking = parsePublicTracking(await readJson(response));

  if (!tracking) {
    throw new ApiClientError("invalid-response", "Invalid tracking response.");
  }

  return { ok: true, data: tracking };
}

export async function getShipments(
  accessToken: string,
  options: { status?: ShipmentStatus; cursor?: string; limit?: number } = {},
): Promise<BackendResult<ShipmentPage>> {
  const search = new URLSearchParams();
  if (options.status) search.set("status", options.status);
  if (options.cursor) search.set("cursor", options.cursor);
  search.set("limit", String(options.limit ?? 20));

  const response = await apiFetch(`/api/v1/shipments?${search}`, {
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const page = parseShipmentPage(await readJson(response));

  if (!page) {
    throw new ApiClientError("invalid-response", "Invalid shipment list response.");
  }

  return { ok: true, data: page };
}

export async function getShipment(
  accessToken: string,
  trackingCode: string,
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch(
    `/api/v1/shipments/${encodeURIComponent(trackingCode)}`,
    { headers: bearer(accessToken) },
  );

  if (!response.ok) return failureFrom(response);
  const shipment = parseShipment(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid shipment detail response.");
  }

  return { ok: true, data: shipment };
}

export async function createShipment(
  accessToken: string,
  idempotencyKey: string,
  input: CreateShipmentInput,
): Promise<BackendResult<ShipmentCreated>> {
  const response = await apiFetch("/api/v1/shipments", {
    method: "POST",
    headers: {
      ...bearer(accessToken),
      "idempotency-key": idempotencyKey,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) return failureFrom(response);
  const shipment = parseShipmentCreated(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid created shipment response.");
  }

  return { ok: true, data: shipment };
}

export async function cancelShipment(
  accessToken: string,
  trackingCode: string,
  reason: string,
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch(
    `/api/v1/shipments/${encodeURIComponent(trackingCode)}/cancel`,
    {
      method: "POST",
      headers: bearer(accessToken),
      body: JSON.stringify({ reason }),
    },
  );

  if (!response.ok) return failureFrom(response);
  const shipment = parseShipment(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid cancelled shipment response.");
  }

  return { ok: true, data: shipment };
}

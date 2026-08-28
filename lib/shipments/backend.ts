import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type CreateShipmentInput,
  type PublicTracking,
  type Shipment,
  type ShipmentPage,
  type ShipmentStatus,
  type UpdateShipmentInput,
  parsePublicTracking,
  parseShipment,
  parseShipmentPage,
} from "./contracts";
import { type ShipmentLabels, parseShipmentLabels } from "./label-contracts";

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

  const response = await apiFetch(`/api/v2/shipments?${search}`, {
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
  shipmentId: string,
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch(
    `/api/v2/shipments/${encodeURIComponent(shipmentId)}`,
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
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch("/api/v2/shipments", {
    method: "POST",
    headers: {
      ...bearer(accessToken),
      "idempotency-key": idempotencyKey,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) return failureFrom(response);
  const shipment = parseShipment(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid created shipment response.");
  }

  return { ok: true, data: shipment };
}

export async function updateShipment(
  accessToken: string,
  shipmentId: string,
  input: UpdateShipmentInput,
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch(
    `/api/v2/shipments/${encodeURIComponent(shipmentId)}`,
    {
      method: "PATCH",
      headers: bearer(accessToken),
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) return failureFrom(response);
  const shipment = parseShipment(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid updated shipment response.");
  }

  return { ok: true, data: shipment };
}

export async function cancelShipment(
  accessToken: string,
  shipmentId: string,
  reason: string,
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch(
    `/api/v1/shipments/${encodeURIComponent(shipmentId)}/cancel`,
    {
      method: "POST",
      headers: bearer(accessToken),
      body: JSON.stringify({ reason }),
    },
  );

  if (!response.ok) return failureFrom(response);

  // Cancellation remains a v1 command. Reload through v2 so the customer UI
  // always receives one consistent shipment contract after the command.
  return getShipment(accessToken, shipmentId);
}


export async function getShipmentLabels(
  accessToken: string,
  shipmentId: string,
): Promise<BackendResult<ShipmentLabels>> {
  const response = await apiFetch(
    `/api/v2/shipments/${encodeURIComponent(shipmentId)}/labels`,
    { headers: bearer(accessToken) },
  );

  if (!response.ok) return failureFrom(response);
  const labels = parseShipmentLabels(await readJson(response));
  if (!labels) {
    throw new ApiClientError("invalid-response", "Invalid shipment labels response.");
  }

  return { ok: true, data: labels };
}

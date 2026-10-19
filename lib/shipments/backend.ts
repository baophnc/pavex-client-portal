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
  type UpdateShipmentInput,
  parsePublicTracking,
  parseShipment,
  parseShipmentCreated,
  parseShipmentPage,
} from "./contracts";
import { type ShopStats, parseShopStats } from "@/lib/shop/contracts";

import { type BulkCreateInput, type BulkRowResult, parseBulkResults } from "./bulk";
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

/** Like failureFrom, but keeps the API's error code so the route can explain the rejection. */
async function failureWithCode(response: Response): Promise<BackendFailure> {
  const payload = await response.json().catch(() => null) as unknown;
  const record = typeof payload === "object" && payload !== null ? payload as Record<string, unknown> : {};
  const nested = typeof record.error === "object" && record.error !== null ? record.error as Record<string, unknown> : record;
  return {
    ...failureFrom(response),
    upstreamCode: typeof nested.code === "string" ? nested.code : undefined,
    upstreamMessage: typeof nested.message === "string" ? nested.message : undefined,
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
  options: { status?: ShipmentStatus; cursor?: string; limit?: number; query?: string } = {},
): Promise<BackendResult<ShipmentPage>> {
  const search = new URLSearchParams();
  if (options.status) search.set("status", options.status);
  if (options.query) search.set("q", options.query);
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

export async function getShipmentLabels(
  accessToken: string,
  trackingCode: string,
): Promise<BackendResult<ShipmentLabels>> {
  const response = await apiFetch(
    `/api/v1/shipments/${encodeURIComponent(trackingCode)}/labels`,
    { headers: bearer(accessToken) },
  );

  if (!response.ok) return failureFrom(response);
  const labels = parseShipmentLabels(await readJson(response));

  if (!labels) {
    throw new ApiClientError("invalid-response", "Invalid shipment labels response.");
  }

  return { ok: true, data: labels };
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

  if (!response.ok) return failureWithCode(response);
  const shipment = parseShipmentCreated(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid created shipment response.");
  }

  return { ok: true, data: shipment };
}

export async function updateShipment(
  accessToken: string,
  trackingCode: string,
  input: UpdateShipmentInput,
): Promise<BackendResult<Shipment>> {
  const response = await apiFetch(
    `/api/v1/shipments/${encodeURIComponent(trackingCode)}`,
    {
      method: "PATCH",
      headers: bearer(accessToken),
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) return failureWithCode(response);
  const shipment = parseShipment(await readJson(response));

  if (!shipment) {
    throw new ApiClientError("invalid-response", "Invalid updated shipment response.");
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

export async function getShopStats(
  accessToken: string,
  range: { from: string; to: string },
): Promise<BackendResult<ShopStats>> {
  const search = new URLSearchParams(range);
  const response = await apiFetch(`/api/v1/shipments/stats?${search}`, {
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const stats = parseShopStats(await readJson(response));

  if (!stats) {
    throw new ApiClientError("invalid-response", "Invalid shop stats response.");
  }

  return { ok: true, data: stats };
}

/** Pricing and booking each row takes a moment; a slice of rows gets more time than one call. */
const BULK_TIMEOUT_MS = 60_000;

export async function createShipmentsBulk(
  accessToken: string,
  input: BulkCreateInput,
): Promise<BackendResult<BulkRowResult[]>> {
  const response = await apiFetch("/api/v1/shipments/bulk", {
    method: "POST",
    headers: bearer(accessToken),
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(BULK_TIMEOUT_MS),
  });

  if (!response.ok) return failureWithCode(response);
  const results = parseBulkResults(await readJson(response));

  if (!results) {
    throw new ApiClientError("invalid-response", "Invalid bulk shipment response.");
  }

  return { ok: true, data: results };
}

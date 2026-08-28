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
} from "@/lib/shipments/contracts";
import { type ShipmentLabels, parseShipmentLabels } from "@/lib/shipments/label-contracts";

type ErrorPayload = { error?: { code?: unknown; message?: unknown } };

export class ShipmentRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ShipmentRequestError";
  }
}

async function request(path: string, init?: RequestInit) {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: init?.body === undefined
        ? init?.headers
        : { "content-type": "application/json", ...init.headers },
    });
  } catch {
    throw new ShipmentRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = await response.json().catch(() => null) as unknown;
  if (!response.ok) {
    const error = payload as ErrorPayload;
    throw new ShipmentRequestError(
      typeof error?.error?.message === "string"
        ? error.error.message
        : "Không thể xử lý vận đơn. Vui lòng thử lại.",
      typeof error?.error?.code === "string"
        ? error.error.code
        : "REQUEST_FAILED",
      response.status,
    );
  }

  return payload;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export async function lookupTracking(code: string): Promise<PublicTracking> {
  const payload = record(await request(`/api/tracking/${encodeURIComponent(code)}`));
  const tracking = parsePublicTracking(payload?.tracking);
  if (!tracking) throw invalidResponse();
  return tracking;
}

export async function listShipments(options: {
  status?: ShipmentStatus;
  cursor?: string;
} = {}): Promise<ShipmentPage> {
  const search = new URLSearchParams();
  if (options.status) search.set("status", options.status);
  if (options.cursor) search.set("cursor", options.cursor);
  const suffix = search.size ? `?${search}` : "";
  const payload = record(await request(`/api/shipments${suffix}`));
  const page = parseShipmentPage(payload?.page);
  if (!page) throw invalidResponse();
  return page;
}

export async function getShipmentDetail(shipmentId: string): Promise<Shipment> {
  const payload = record(
    await request(`/api/shipments/${encodeURIComponent(shipmentId)}`),
  );
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function submitShipment(
  input: CreateShipmentInput,
  idempotencyKey: string,
): Promise<Shipment> {
  const payload = record(await request("/api/shipments", {
    method: "POST",
    headers: { "idempotency-key": idempotencyKey },
    body: JSON.stringify(input),
  }));
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function updateShipmentMetadata(
  shipmentId: string,
  input: UpdateShipmentInput,
): Promise<Shipment> {
  const payload = record(await request(
    `/api/shipments/${encodeURIComponent(shipmentId)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  ));
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function requestShipmentCancellation(
  shipmentId: string,
  reason: string,
): Promise<Shipment> {
  const payload = record(await request(
    `/api/shipments/${encodeURIComponent(shipmentId)}/cancel`,
    { method: "POST", body: JSON.stringify({ reason }) },
  ));
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

function invalidResponse() {
  return new ShipmentRequestError(
    "Dữ liệu vận đơn trả về không hợp lệ.",
    "INVALID_RESPONSE",
    502,
  );
}


export async function getShipmentLabelSet(shipmentId: string): Promise<ShipmentLabels> {
  const payload = record(
    await request(`/api/shipments/${encodeURIComponent(shipmentId)}/labels`),
  );
  const labels = parseShipmentLabels(payload?.labels);
  if (!labels) throw invalidResponse();
  return labels;
}

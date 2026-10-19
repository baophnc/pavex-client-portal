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
} from "@/lib/shipments/contracts";
import { type BulkCreateInput, type BulkRowResult, parseBulkResults } from "@/lib/shipments/bulk";
import { type ShipmentLabels, parseShipmentLabels } from "@/lib/shipments/label-contracts";

type ErrorPayload = { error?: { code?: unknown; message?: unknown; trackingCode?: unknown } };

export class ShipmentRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
    /** The other shipment involved, e.g. the one already using a merchant reference. */
    public readonly trackingCode?: string,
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
      typeof error?.error?.trackingCode === "string" ? error.error.trackingCode : undefined,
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
  query?: string;
} = {}): Promise<ShipmentPage> {
  const search = new URLSearchParams();
  if (options.status) search.set("status", options.status);
  if (options.query) search.set("q", options.query);
  if (options.cursor) search.set("cursor", options.cursor);
  const suffix = search.size ? `?${search}` : "";
  const payload = record(await request(`/api/shipments${suffix}`));
  const page = parseShipmentPage(payload?.page);
  if (!page) throw invalidResponse();
  return page;
}

export async function getShipmentDetail(trackingCode: string): Promise<Shipment> {
  const payload = record(
    await request(`/api/shipments/${encodeURIComponent(trackingCode)}`),
  );
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function submitShipment(
  input: CreateShipmentInput,
  idempotencyKey: string,
): Promise<ShipmentCreated> {
  const payload = record(await request("/api/shipments", {
    method: "POST",
    headers: { "idempotency-key": idempotencyKey },
    body: JSON.stringify(input),
  }));
  const shipment = parseShipmentCreated(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function requestShipmentCancellation(
  trackingCode: string,
  reason: string,
): Promise<Shipment> {
  const payload = record(await request(
    `/api/shipments/${encodeURIComponent(trackingCode)}/cancel`,
    { method: "POST", body: JSON.stringify({ reason }) },
  ));
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function requestShipmentUpdate(
  trackingCode: string,
  input: UpdateShipmentInput,
): Promise<Shipment> {
  const payload = record(await request(
    `/api/shipments/${encodeURIComponent(trackingCode)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  ));
  const shipment = parseShipment(payload?.shipment);
  if (!shipment) throw invalidResponse();
  return shipment;
}

export async function getShipmentLabelSet(trackingCode: string): Promise<ShipmentLabels> {
  const payload = record(
    await request(`/api/shipments/${encodeURIComponent(trackingCode)}/labels`),
  );
  const labels = parseShipmentLabels(payload?.labels);
  if (!labels) throw invalidResponse();
  return labels;
}

function invalidResponse() {
  return new ShipmentRequestError(
    "Dữ liệu vận đơn trả về không hợp lệ.",
    "INVALID_RESPONSE",
    502,
  );
}

/** One slice of a spreadsheet upload; the BFF answers per row with a message a shop owner can act on. */
export async function createShipmentsBulk(input: BulkCreateInput): Promise<BulkRowResult[]> {
  const payload = await request("/api/shipments/bulk", { method: "POST", body: JSON.stringify(input) });
  const results = parseBulkResults(payload);
  if (!results) throw invalidResponse();
  return results;
}

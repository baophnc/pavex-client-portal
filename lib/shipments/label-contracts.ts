export type ParcelLabel = {
  parcelId: string;
  parcelCode: string;
  sequence: number;
  trackingCode: string;
  serviceLevel: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  qrPayload: string;
};

export type ShipmentLabels = {
  shipmentId: string;
  trackingCode: string;
  shipmentVersion: number;
  parcels: ParcelLabel[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isUuid(value: unknown): value is string {
  return isString(value) && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseParcelLabel(value: unknown): ParcelLabel | null {
  if (
    !isRecord(value) ||
    !isUuid(value.parcelId) ||
    !isString(value.parcelCode) ||
    !Number.isInteger(value.sequence) ||
    !isString(value.trackingCode) ||
    !isString(value.serviceLevel) ||
    !isString(value.senderName) ||
    !isString(value.senderPhone) ||
    !isString(value.senderAddress) ||
    !isString(value.recipientName) ||
    !isString(value.recipientPhone) ||
    !isString(value.recipientAddress) ||
    !isNumber(value.codAmount) ||
    !isString(value.qrPayload) ||
    value.qrPayload.length === 0 ||
    value.qrPayload.length > 512
  ) return null;

  return value as ParcelLabel;
}

export function parseShipmentLabels(value: unknown): ShipmentLabels | null {
  if (
    !isRecord(value) ||
    !isUuid(value.shipmentId) ||
    !isString(value.trackingCode) ||
    !isNumber(value.shipmentVersion) ||
    !Array.isArray(value.parcels)
  ) return null;

  const parcels = value.parcels.map(parseParcelLabel);
  if (!parcels.every((parcel): parcel is ParcelLabel => parcel !== null)) return null;

  return {
    shipmentId: value.shipmentId,
    trackingCode: value.trackingCode,
    shipmentVersion: value.shipmentVersion,
    parcels,
  };
}

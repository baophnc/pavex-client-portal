import { shipmentServiceLevels, type ShipmentServiceLevel } from "./contracts";

export type ParcelLabel = {
  parcelCode: string;
  sequence: number;
  serviceLevel: ShipmentServiceLevel;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  destinationHubCode: string;
  chargeableWeightKg: number;
  isFragile: boolean;
  /** Collected once for the whole shipment, on the first parcel delivered. */
  amountToCollect: number;
  note: string | null;
  qrPayload: string;
};

export type ShipmentLabels = {
  trackingCode: string;
  parcelCount: number;
  amountToCollect: number;
  parcels: ParcelLabel[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseParcelLabel(value: unknown): ParcelLabel | null {
  if (
    !isRecord(value) ||
    !isString(value.parcelCode) ||
    !Number.isInteger(value.sequence) ||
    !isString(value.serviceLevel) ||
    !shipmentServiceLevels.includes(value.serviceLevel as ShipmentServiceLevel) ||
    !isString(value.senderName) ||
    !isString(value.senderPhone) ||
    !isString(value.senderAddress) ||
    !isString(value.recipientName) ||
    !isString(value.recipientPhone) ||
    !isString(value.recipientAddress) ||
    !isString(value.destinationHubCode) ||
    !isNumber(value.chargeableWeightKg) ||
    typeof value.isFragile !== "boolean" ||
    !isNumber(value.amountToCollect) ||
    !(value.note === null || isString(value.note)) ||
    !isString(value.qrPayload) ||
    value.qrPayload.length === 0 ||
    value.qrPayload.length > 512
  ) return null;

  return value as ParcelLabel;
}

export function parseShipmentLabels(value: unknown): ShipmentLabels | null {
  if (
    !isRecord(value) ||
    !isString(value.trackingCode) ||
    !Number.isInteger(value.parcelCount) ||
    !isNumber(value.amountToCollect) ||
    !Array.isArray(value.parcels)
  ) return null;

  const parcels = value.parcels.map(parseParcelLabel);
  if (!parcels.every((parcel): parcel is ParcelLabel => parcel !== null)) return null;

  return {
    trackingCode: value.trackingCode,
    parcelCount: value.parcelCount as number,
    amountToCollect: value.amountToCollect,
    parcels,
  };
}

import { isShipmentPhone, normalizeShipmentPhone } from "./phone";

export const shipmentStatuses = [
  "AWAITING_PICKUP",
  "PICKED_UP",
  "AT_ORIGIN_HUB",
  "IN_TRANSIT",
  "AT_DESTINATION_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERY_FAILED",
  "PARTIALLY_DELIVERED",
  "DELIVERED",
  "RETURNING",
  "RETURNED",
  "CANCELLED",
] as const;

export const shipmentLifecycleStatuses = ["ACTIVE", "COMPLETED", "CANCELLED"] as const;
export const shipmentServiceLevels = ["STANDARD", "EXPRESS"] as const;
export const shipmentRoutingStatuses = ["UNPLANNED", "RESERVED", "IN_TRANSIT", "CONSUMED", "RELEASED"] as const;
export const shipmentCoverageTiers = ["STANDARD", "REMOTE", "ISLAND"] as const;
export const shipmentPricingZones = ["SAME_PROVINCE", "SAME_REGION", "CROSS_REGION"] as const;
export const shipmentCollectionStatuses = ["NOT_REQUIRED", "PENDING", "COLLECTED", "VOIDED"] as const;
export const parcelStatuses = [
  "AWAITING_PICKUP",
  "PICKED_UP",
  "AT_ORIGIN_HUB",
  "IN_TRANSIT",
  "AT_TRANSIT_HUB",
  "AT_DESTINATION_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERY_FAILED",
  "DELIVERED",
  "RETURNING",
  "RETURNED",
  "CANCELLED",
] as const;
export const goodsCategories = [
  "DOCUMENTS",
  "APPAREL",
  "ELECTRONICS",
  "DRY_FOOD",
  "COSMETICS",
  "HOUSEHOLD",
  "FRAGILE_GOODS",
  "OTHER",
] as const;

export type ShipmentStatus = (typeof shipmentStatuses)[number];
export type ShipmentLifecycleStatus = (typeof shipmentLifecycleStatuses)[number];
export type ShipmentServiceLevel = (typeof shipmentServiceLevels)[number];
export type ShipmentRoutingStatus = (typeof shipmentRoutingStatuses)[number];
export type ShipmentCoverageTier = (typeof shipmentCoverageTiers)[number];
export type ShipmentPricingZone = (typeof shipmentPricingZones)[number];
export type ShipmentCollectionStatus = (typeof shipmentCollectionStatuses)[number];
export type ParcelStatus = (typeof parcelStatuses)[number];
export type GoodsCategory = (typeof goodsCategories)[number];
export type ShippingFeePayer = "SENDER" | "RECIPIENT";

export type ShipmentAddressInput = {
  contactName: string;
  contactPhone: string;
  addressLine: string;
  provinceCode: string;
  wardCode: string;
};

export type ParcelContentsInput = {
  description: string;
  quantity: number;
  category: GoodsCategory;
  isFragile: boolean;
};

export type CreateShipmentInput = {
  quoteId: string;
  merchantReference: string | null;
  /** The sender is one of the merchant's saved pickup addresses; the backend builds it. */
  pickupAddressId: string;
  recipient: ShipmentAddressInput;
  shippingFeePayer: ShippingFeePayer;
  parcels: ParcelContentsInput[];
  note: string | null;
};

export type ShipmentAddress = ShipmentAddressInput & {
  provinceName: string;
  wardName: string;
};

export type ShipmentPricing = {
  rateCode: string;
  rateVersion: string;
  currency: string;
  serviceLevel: ShipmentServiceLevel;
  pricingZone: ShipmentPricingZone;
  baseFee: number;
  additionalWeightFee: number;
  areaSurcharge: number;
  codFee: number;
  insuranceFee: number;
  shippingFee: number;
  codAmount: number;
  declaredValue: number;
  estimatedMinDays: number;
  estimatedMaxDays: number;
};

/**
 * What the courier collects from the recipient (COD plus the shipping fee when the recipient pays)
 * and the shipping fee charged to the merchant.
 */
export type ShipmentCollection = {
  status: ShipmentCollectionStatus;
  amountToCollect: number;
  codAmount: number;
  recipientShippingFee: number;
  merchantShippingFee: number;
  collectedAmount: number | null;
  collectedAt: string | null;
};

export type ShipmentRouting = {
  originHubCode: string;
  originHubName: string;
  originCoverageTier: ShipmentCoverageTier;
  destinationHubCode: string;
  destinationHubName: string;
  destinationCoverageTier: ShipmentCoverageTier;
  routeRevision: number;
  reservedWeightKg: number;
  estimatedDeliveryAt: string | null;
  estimatedTransitMinutes: number | null;
  distanceKm: number | null;
  status: ShipmentRoutingStatus;
};

export type Parcel = {
  code: string;
  sequence: number;
  description: string;
  quantity: number;
  category: GoodsCategory;
  isFragile: boolean;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  status: ParcelStatus;
};

export type ShipmentCreated = {
  trackingCode: string;
  merchantReference: string | null;
  status: ShipmentStatus;
  sender: ShipmentAddress;
  recipient: ShipmentAddress;
  shippingFeePayer: ShippingFeePayer;
  pricing: ShipmentPricing;
  collection: ShipmentCollection;
  routing: ShipmentRouting;
  parcels: Parcel[];
  note: string | null;
  createdAt: string;
};

export type ShipmentSummary = {
  trackingCode: string;
  merchantReference: string | null;
  status: ShipmentStatus;
  serviceLevel: ShipmentServiceLevel;
  shippingFee: number;
  codAmount: number;
  amountToCollect: number;
  destinationProvinceCode: string;
  destinationProvinceName: string;
  destinationWardCode: string;
  destinationWardName: string;
  originHubCode: string;
  originHubName: string;
  destinationHubCode: string;
  destinationHubName: string;
  parcelCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ShipmentPage = {
  items: ShipmentSummary[];
  nextCursor: string | null;
};

export type ShipmentTimelineEvent = {
  status: ShipmentStatus;
  code: string;
  description: string;
  parcelCode: string | null;
  locationName: string | null;
  occurredAt: string;
};

export type Shipment = {
  trackingCode: string;
  merchantReference: string | null;
  /** The saved pickup point the sender came from; null on shipments created before it was kept. */
  pickupAddressId: string | null;
  status: ShipmentStatus;
  lifecycleStatus: ShipmentLifecycleStatus;
  sender: ShipmentAddress;
  recipient: ShipmentAddress;
  shippingFeePayer: ShippingFeePayer;
  pricing: ShipmentPricing;
  collection: ShipmentCollection;
  routing: ShipmentRouting;
  parcels: Parcel[];
  timeline: ShipmentTimelineEvent[];
  note: string | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PublicTracking = {
  trackingCode: string;
  parcelCode: string | null;
  status: string;
  serviceLevel: ShipmentServiceLevel;
  origin: {
    provinceCode: string;
    provinceName: string;
    wardCode: string;
    wardName: string;
  };
  destination: {
    provinceCode: string;
    provinceName: string;
    wardCode: string;
    wardName: string;
  };
  currentLocation: string | null;
  estimatedDeliveryFrom: string;
  estimatedDeliveryTo: string;
  parcelCount: number;
  timeline: Array<{
    status: ShipmentStatus;
    description: string;
    locationName: string | null;
    occurredAt: string;
  }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || isNumber(value);
}

function isDate(value: unknown): value is string {
  return isString(value) && !Number.isNaN(Date.parse(value));
}

function isNullableDate(value: unknown): value is string | null {
  return value === null || isDate(value);
}

function isUuid(value: unknown): value is string {
  return isString(value) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

/**
 * Display-only codes (statuses, zones, tiers, categories) accept any well-formed value, so a
 * status added in the backend shows its raw code instead of failing the whole page.
 */
function isCode(value: unknown): value is string {
  return isString(value) && /^[A-Z][A-Z0-9_]{0,59}$/.test(value);
}

function oneOf<T extends readonly string[]>(values: T, value: unknown): value is T[number] {
  return isString(value) && values.includes(value as T[number]);
}

function parseAddress(value: unknown): ShipmentAddress | null {
  if (
    !isRecord(value) ||
    !isString(value.contactName) ||
    !isString(value.contactPhone) ||
    !isString(value.addressLine) ||
    !isString(value.provinceCode) ||
    !isString(value.provinceName) ||
    !isString(value.wardCode) ||
    !isString(value.wardName)
  ) return null;

  return value as ShipmentAddress;
}

function parsePricing(value: unknown): ShipmentPricing | null {
  if (!isRecord(value)) return null;
  const numberFields = [
    "baseFee", "additionalWeightFee", "areaSurcharge", "codFee", "insuranceFee",
    "shippingFee", "codAmount", "declaredValue", "estimatedMinDays", "estimatedMaxDays",
  ] as const;

  if (
    !isString(value.rateCode) ||
    !isString(value.rateVersion) ||
    !isString(value.currency) ||
    !oneOf(shipmentServiceLevels, value.serviceLevel) ||
    !isCode(value.pricingZone) ||
    !numberFields.every((field) => isNumber(value[field]))
  ) return null;

  return value as ShipmentPricing;
}

function parseCollection(value: unknown): ShipmentCollection | null {
  if (
    !isRecord(value) ||
    !isCode(value.status) ||
    !isNumber(value.amountToCollect) ||
    !isNumber(value.codAmount) ||
    !isNumber(value.recipientShippingFee) ||
    !isNumber(value.merchantShippingFee) ||
    !isNullableNumber(value.collectedAmount) ||
    !isNullableDate(value.collectedAt)
  ) return null;

  return value as ShipmentCollection;
}

function parseRouting(value: unknown): ShipmentRouting | null {
  if (
    !isRecord(value) ||
    !isString(value.originHubCode) ||
    !isString(value.originHubName) ||
    !isCode(value.originCoverageTier) ||
    !isString(value.destinationHubCode) ||
    !isString(value.destinationHubName) ||
    !isCode(value.destinationCoverageTier) ||
    !Number.isInteger(value.routeRevision) ||
    !isNumber(value.reservedWeightKg) ||
    !isNullableDate(value.estimatedDeliveryAt) ||
    !isNullableNumber(value.estimatedTransitMinutes) ||
    !isNullableNumber(value.distanceKm) ||
    !isCode(value.status)
  ) return null;

  return value as ShipmentRouting;
}

function parseParcel(value: unknown): Parcel | null {
  if (!isRecord(value)) return null;
  const numberFields = [
    "sequence", "quantity", "actualWeightKg", "volumetricWeightKg", "chargeableWeightKg",
    "lengthCm", "widthCm", "heightCm",
  ] as const;

  if (
    !isString(value.code) ||
    !isString(value.description) ||
    !numberFields.every((field) => isNumber(value[field])) ||
    !isCode(value.category) ||
    typeof value.isFragile !== "boolean" ||
    !isCode(value.status)
  ) return null;

  return value as Parcel;
}

export function parseShipmentCreated(value: unknown): ShipmentCreated | null {
  if (!isRecord(value)) return null;
  const sender = parseAddress(value.sender);
  const recipient = parseAddress(value.recipient);
  const pricing = parsePricing(value.pricing);
  const collection = parseCollection(value.collection);
  const routing = parseRouting(value.routing);
  const parcels = Array.isArray(value.parcels) ? value.parcels.map(parseParcel) : [];

  if (
    !isString(value.trackingCode) ||
    !isNullableString(value.merchantReference) ||
    !isCode(value.status) ||
    !sender || !recipient ||
    (value.shippingFeePayer !== "SENDER" && value.shippingFeePayer !== "RECIPIENT") ||
    !pricing || !collection || !routing ||
    !Array.isArray(value.parcels) ||
    !parcels.every((parcel): parcel is Parcel => parcel !== null) ||
    !isNullableString(value.note) ||
    !isDate(value.createdAt)
  ) return null;

  return {
    trackingCode: value.trackingCode,
    merchantReference: value.merchantReference,
    status: value.status as ShipmentStatus,
    sender,
    recipient,
    shippingFeePayer: value.shippingFeePayer,
    pricing,
    collection,
    routing,
    parcels,
    note: value.note,
    createdAt: value.createdAt,
  };
}

function parseShipmentSummary(value: unknown): ShipmentSummary | null {
  if (
    !isRecord(value) ||
    !isString(value.trackingCode) ||
    !isNullableString(value.merchantReference) ||
    !isCode(value.status) ||
    !oneOf(shipmentServiceLevels, value.serviceLevel) ||
    !isNumber(value.shippingFee) ||
    !isNumber(value.codAmount) ||
    !isNumber(value.amountToCollect) ||
    !isString(value.destinationProvinceCode) ||
    !isString(value.destinationProvinceName) ||
    !isString(value.destinationWardCode) ||
    !isString(value.destinationWardName) ||
    !isString(value.originHubCode) ||
    !isString(value.originHubName) ||
    !isString(value.destinationHubCode) ||
    !isString(value.destinationHubName) ||
    !isNumber(value.parcelCount) ||
    !isDate(value.createdAt) ||
    !isDate(value.updatedAt)
  ) return null;

  return value as ShipmentSummary;
}

export function parseShipmentPage(value: unknown): ShipmentPage | null {
  if (!isRecord(value) || !Array.isArray(value.items) || !isNullableString(value.nextCursor)) {
    return null;
  }
  const items = value.items.map(parseShipmentSummary);
  return items.every((item): item is ShipmentSummary => item !== null)
    ? { items, nextCursor: value.nextCursor }
    : null;
}

function parseTimelineEvent(value: unknown): ShipmentTimelineEvent | null {
  if (
    !isRecord(value) ||
    !isCode(value.status) ||
    !isString(value.code) ||
    !isString(value.description) ||
    !isNullableString(value.parcelCode) ||
    !isNullableString(value.locationName) ||
    !isDate(value.occurredAt)
  ) return null;
  return value as ShipmentTimelineEvent;
}

export function parseShipment(value: unknown): Shipment | null {
  if (!isRecord(value)) return null;
  const sender = parseAddress(value.sender);
  const recipient = parseAddress(value.recipient);
  const pricing = parsePricing(value.pricing);
  const collection = parseCollection(value.collection);
  const routing = parseRouting(value.routing);
  const parcels = Array.isArray(value.parcels) ? value.parcels.map(parseParcel) : [];
  const timeline = Array.isArray(value.timeline) ? value.timeline.map(parseTimelineEvent) : [];

  if (
    !isString(value.trackingCode) ||
    !isNullableString(value.merchantReference) ||
    !(value.pickupAddressId == null || isUuid(value.pickupAddressId)) ||
    !isCode(value.status) ||
    !oneOf(shipmentLifecycleStatuses, value.lifecycleStatus) ||
    !sender || !recipient ||
    (value.shippingFeePayer !== "SENDER" && value.shippingFeePayer !== "RECIPIENT") ||
    !pricing || !collection || !routing ||
    !Array.isArray(value.parcels) ||
    !parcels.every((parcel): parcel is Parcel => parcel !== null) ||
    !Array.isArray(value.timeline) ||
    !timeline.every((event): event is ShipmentTimelineEvent => event !== null) ||
    !isNullableString(value.note) ||
    !isNullableString(value.cancellationReason) ||
    !isNullableDate(value.cancelledAt) ||
    !isNullableDate(value.completedAt) ||
    !isDate(value.createdAt) ||
    !isDate(value.updatedAt)
  ) return null;

  return {
    trackingCode: value.trackingCode,
    merchantReference: value.merchantReference,
    status: value.status as ShipmentStatus,
    lifecycleStatus: value.lifecycleStatus,
    pickupAddressId: (value.pickupAddressId as string | null | undefined) ?? null,
    sender,
    recipient,
    shippingFeePayer: value.shippingFeePayer,
    pricing,
    collection,
    routing,
    parcels,
    timeline,
    note: value.note,
    cancellationReason: value.cancellationReason,
    cancelledAt: value.cancelledAt,
    completedAt: value.completedAt,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function parsePublicTracking(value: unknown): PublicTracking | null {
  if (!isRecord(value) || !isRecord(value.origin) || !isRecord(value.destination)) return null;
  if (
    !isString(value.trackingCode) ||
    !isNullableString(value.parcelCode) ||
    !isString(value.status) ||
    !oneOf(shipmentServiceLevels, value.serviceLevel) ||
    !isString(value.origin.provinceCode) ||
    !isString(value.origin.provinceName) ||
    !isString(value.origin.wardCode) ||
    !isString(value.origin.wardName) ||
    !isString(value.destination.provinceCode) ||
    !isString(value.destination.provinceName) ||
    !isString(value.destination.wardCode) ||
    !isString(value.destination.wardName) ||
    !isNullableString(value.currentLocation) ||
    !isDate(value.estimatedDeliveryFrom) ||
    !isDate(value.estimatedDeliveryTo) ||
    !isNumber(value.parcelCount) ||
    !Array.isArray(value.timeline)
  ) return null;

  const timeline = value.timeline.map((item) => {
    if (
      !isRecord(item) ||
      !isCode(item.status) ||
      !isString(item.description) ||
      !isNullableString(item.locationName) ||
      !isDate(item.occurredAt)
    ) return null;
    return item as PublicTracking["timeline"][number];
  });

  return timeline.every((item): item is PublicTracking["timeline"][number] => item !== null)
    ? ({ ...value, timeline } as PublicTracking)
    : null;
}

function validText(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maximum;
}

function parseInputAddress(value: unknown): ShipmentAddressInput | null {
  if (
    !isRecord(value) ||
    !validText(value.contactName, 120) ||
    !isString(value.contactPhone) ||
    !isShipmentPhone(value.contactPhone) ||
    !validText(value.addressLine, 500) ||
    !validText(value.provinceCode, 20) ||
    !validText(value.wardCode, 20)
  ) return null;

  return {
    contactName: value.contactName.trim(),
    contactPhone: normalizeShipmentPhone(value.contactPhone),
    addressLine: value.addressLine.trim(),
    provinceCode: value.provinceCode.trim(),
    wardCode: value.wardCode.trim(),
  };
}

export function parseCreateShipmentInput(value: unknown): CreateShipmentInput | null {
  if (!isRecord(value) || !isUuid(value.quoteId) || !isUuid(value.pickupAddressId)) return null;
  const recipient = parseInputAddress(value.recipient);
  if (!recipient) return null;
  if (value.shippingFeePayer !== "SENDER" && value.shippingFeePayer !== "RECIPIENT") return null;
  if (!Array.isArray(value.parcels) || value.parcels.length < 1 || value.parcels.length > 20) return null;

  const parcels = value.parcels.map((parcel) => {
    if (
      !isRecord(parcel) ||
      !validText(parcel.description, 500) ||
      !Number.isInteger(parcel.quantity) ||
      (parcel.quantity as number) < 1 ||
      (parcel.quantity as number) > 10_000 ||
      !oneOf(goodsCategories, parcel.category) ||
      typeof parcel.isFragile !== "boolean"
    ) return null;

    return {
      description: parcel.description.trim(),
      quantity: parcel.quantity as number,
      category: parcel.category,
      isFragile: parcel.isFragile,
    } satisfies ParcelContentsInput;
  });

  if (!parcels.every((parcel): parcel is ParcelContentsInput => parcel !== null)) return null;
  if (!isNullableString(value.merchantReference) || (value.merchantReference?.length ?? 0) > 100) return null;
  if (!isNullableString(value.note) || (value.note?.length ?? 0) > 1000) return null;

  return {
    quoteId: value.quoteId,
    merchantReference: value.merchantReference?.trim() || null,
    pickupAddressId: value.pickupAddressId,
    recipient,
    shippingFeePayer: value.shippingFeePayer,
    parcels,
    note: value.note?.trim() || null,
  };
}

const shipmentCodePattern = /^PAVEX[0-9]{6}[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10}$/;
const parcelCodePattern = /^PAVEX[0-9]{6}[0-9ABCDEFGHJKMNPQRSTVWXYZ]{10}-[0-9]{2}$/;

export function isShipmentTrackingCode(value: string) {
  return shipmentCodePattern.test(value.trim().toUpperCase());
}

export function isTrackingCode(value: string) {
  const normalized = value.trim().toUpperCase();
  return shipmentCodePattern.test(normalized) || parcelCodePattern.test(normalized);
}

/**
 * A merchant's edit before pickup: only the fields being changed are sent. An empty note or
 * reference clears it; another pickup point must be in the shipment's ward.
 */
export type UpdateShipmentInput = {
  recipientName?: string;
  recipientPhone?: string;
  recipientAddressLine?: string;
  note?: string;
  merchantReference?: string;
  pickupAddressId?: string;
};

export function parseUpdateShipmentInput(value: unknown): UpdateShipmentInput | null {
  if (!isRecord(value)) return null;
  const limits: Record<Exclude<keyof UpdateShipmentInput, "pickupAddressId">, number> = {
    recipientName: 120,
    recipientPhone: 20,
    recipientAddressLine: 500,
    note: 1000,
    merchantReference: 100,
  };
  const input: UpdateShipmentInput = {};
  for (const [field, max] of Object.entries(limits) as [keyof typeof limits, number][]) {
    const raw = value[field];
    if (raw === undefined) continue;
    if (typeof raw !== "string" || raw.length > max) return null;
    input[field] = raw.trim();
  }
  if (value.pickupAddressId !== undefined) {
    if (!isUuid(value.pickupAddressId)) return null;
    input.pickupAddressId = value.pickupAddressId;
  }
  // Name, phone and street are required on a shipment, so they can be changed but not cleared.
  if (input.recipientName === "" || input.recipientPhone === "" || input.recipientAddressLine === "") return null;
  if (input.recipientPhone !== undefined) {
    if (!isShipmentPhone(input.recipientPhone)) return null;
    input.recipientPhone = normalizeShipmentPhone(input.recipientPhone);
  }
  return Object.keys(input).length ? input : null;
}

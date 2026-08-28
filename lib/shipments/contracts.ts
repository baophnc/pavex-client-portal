export const shipmentStatuses = [
  "AwaitingPickup",
  "PickedUp",
  "AtOriginHub",
  "InTransit",
  "AtDestinationHub",
  "OutForDelivery",
  "DeliveryFailed",
  "PartiallyDelivered",
  "Delivered",
  "Returning",
  "Returned",
  "Cancelled",
] as const;

export const shipmentLifecycleStatuses = ["Draft", "Active", "Completed", "Cancelled"] as const;

export const parcelStatuses = shipmentStatuses.filter(
  (status) => status !== "PartiallyDelivered",
);

export const parcelStages = [
  "AwaitingPickup",
  "PickedUp",
  "AtHub",
  "InTransit",
  "OutForDelivery",
  "DeliveryException",
  "Delivered",
  "Returning",
  "Returned",
  "Cancelled",
] as const;

export const goodsCategories = [
  "Documents",
  "Apparel",
  "Electronics",
  "DryFood",
  "Cosmetics",
  "Household",
  "FragileGoods",
  "Other",
] as const;

export const shipmentRoutingStatuses = ["Unplanned", "Reserved", "InTransit", "Consumed", "Released"] as const;
export const shipmentRouteLegStatuses = ["Reserved", "Consumed", "Released"] as const;
export const parcelFlowDirections = ["Forward", "Return"] as const;
export const parcelLocationTypes = ["Unknown", "Sender", "Hub", "RouteLeg", "Courier", "Recipient"] as const;
export const parcelCustodyTypes = ["Unknown", "Sender", "Courier", "Hub", "LineHaul", "Recipient"] as const;
export const parcelScanActions = [
  "PickupCollected",
  "HubReceived",
  "HubLoaded",
  "HubUnloaded",
  "HubDeparted",
  "CourierHandover",
  "CourierReturned",
  "ReturnReceived",
  "ReturnDeparted",
  "ManualCheckpoint",
] as const;
export const parcelScanSources = ["MobileApp", "HandheldScanner", "AdminWeb", "System", "Api"] as const;
export const parcelScanOutcomes = ["Accepted", "Rejected"] as const;

export type ShipmentStatus = (typeof shipmentStatuses)[number];
export type ShipmentLifecycleStatus = (typeof shipmentLifecycleStatuses)[number];
export type ParcelStatus = (typeof parcelStatuses)[number];
export type ParcelStage = (typeof parcelStages)[number];
export type GoodsCategory = (typeof goodsCategories)[number];
export type ShipmentRoutingStatus = (typeof shipmentRoutingStatuses)[number];
export type ShipmentRouteLegStatus = (typeof shipmentRouteLegStatuses)[number];
export type ParcelFlowDirection = (typeof parcelFlowDirections)[number];
export type ParcelLocationType = (typeof parcelLocationTypes)[number];
export type ParcelCustodyType = (typeof parcelCustodyTypes)[number];
export type ParcelScanAction = (typeof parcelScanActions)[number];
export type ParcelScanSource = (typeof parcelScanSources)[number];
export type ParcelScanOutcome = (typeof parcelScanOutcomes)[number];
export type ShippingFeePayer = "Sender" | "Recipient";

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
  sender: ShipmentAddressInput;
  recipient: ShipmentAddressInput;
  shippingFeePayer: ShippingFeePayer;
  parcels: ParcelContentsInput[];
  note: string | null;
};

export type UpdateShipmentInput = {
  merchantReference: string | null;
  note: string | null;
  version: number;
};

export type ShipmentSummary = {
  id: string;
  trackingCode: string;
  merchantReference: string | null;
  status: ShipmentStatus;
  lifecycleStatus: ShipmentLifecycleStatus;
  serviceLevel: string;
  shippingFee: number;
  codAmount: number;
  originHubCode: string;
  destinationHubCode: string;
  parcelCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ShipmentPage = {
  items: ShipmentSummary[];
  nextCursor: string | null;
};

export type ShipmentAddress = ShipmentAddressInput;

export type ShipmentPricing = {
  quoteId: string;
  quoteRequestId: string;
  rateVersion: string;
  serviceLevel: string;
  lane: string;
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
  quoteExpiresAt: string;
};

export type ShipmentRouteLeg = {
  id: string;
  sequence: number;
  capacityReservationId: string | null;
  laneId: string;
  laneCode: string;
  fromHubId: string;
  fromHubCode: string;
  toHubId: string;
  toHubCode: string;
  transportMode: string;
  serviceDate: string;
  departureAt: string;
  arrivalAt: string;
  estimatedTransitMinutes: number;
  distanceKm: number | null;
  reservedWeightKg: number;
  status: ShipmentRouteLegStatus;
};

export type ShipmentRouting = {
  originServiceAreaId: string;
  originHubId: string;
  originHubCode: string;
  originGatewayHubId: string;
  originGatewayHubCode: string;
  destinationServiceAreaId: string;
  destinationHubId: string;
  destinationHubCode: string;
  destinationGatewayHubId: string;
  destinationGatewayHubCode: string;
  routeRevision: number;
  capacityReservationBatchId: string | null;
  reservedWeightKg: number;
  status: ShipmentRoutingStatus;
  readyAt: string | null;
  estimatedDeliveryAt: string | null;
  estimatedTransitMinutes: number | null;
  distanceKm: number | null;
  legs: ShipmentRouteLeg[];
};

export type Parcel = {
  id: string;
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
  stage: ParcelStage;
  flowDirection: ParcelFlowDirection;
  currentLocationType: ParcelLocationType;
  currentHubId: string | null;
  currentRouteLegId: string | null;
  currentAssignmentId: string | null;
  custodyType: ParcelCustodyType;
  custodyReferenceId: string | null;
  version: number;
  updatedAt: string;
};

export type ShipmentEvent = {
  id: string;
  parcelId: string | null;
  status: ShipmentStatus;
  parcelStage: ParcelStage | null;
  code: string;
  description: string;
  actorUserId: string | null;
  hubId: string | null;
  locationName: string | null;
  routeLegId: string | null;
  assignmentId: string | null;
  scanId: string | null;
  occurredAt: string;
  recordedAt: string;
};

export type ParcelScan = {
  scanId: string;
  parcelId: string;
  action: ParcelScanAction;
  actorUserId: string;
  source: ParcelScanSource;
  outcome: ParcelScanOutcome;
  hubId: string | null;
  routeLegId: string | null;
  assignmentId: string | null;
  deviceId: string | null;
  latitude: number | null;
  longitude: number | null;
  rejectionCode: string | null;
  occurredAt: string;
  receivedAt: string;
};

export type Shipment = {
  id: string;
  trackingCode: string;
  merchantId: string;
  merchantReference: string | null;
  status: ShipmentStatus;
  lifecycleStatus: ShipmentLifecycleStatus;
  version: number;
  sender: ShipmentAddress;
  recipient: ShipmentAddress;
  shippingFeePayer: ShippingFeePayer;
  pricing: ShipmentPricing;
  routing: ShipmentRouting;
  parcels: Parcel[];
  events: ShipmentEvent[];
  scans: ParcelScan[];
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
  serviceLevel: string;
  origin: { provinceCode: string; wardCode: string };
  destination: { provinceCode: string; wardCode: string };
  currentLocation: string | null;
  estimatedDeliveryFrom: string;
  estimatedDeliveryTo: string;
  parcelCount: number;
  timeline: Array<{
    status: string;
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

function isUuid(value: unknown): value is string {
  return isString(value) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isNullableUuid(value: unknown): value is string | null {
  return value === null || isUuid(value);
}

function isDate(value: unknown): value is string {
  return isString(value) && !Number.isNaN(Date.parse(value));
}

function isNullableDate(value: unknown): value is string | null {
  return value === null || isDate(value);
}

function isDateOnly(value: unknown): value is string {
  return isString(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);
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
    !isString(value.wardCode)
  ) {
    return null;
  }

  return value as ShipmentAddress;
}

function parseShipmentSummary(value: unknown): ShipmentSummary | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !isString(value.trackingCode) ||
    !isNullableString(value.merchantReference) ||
    !oneOf(shipmentStatuses, value.status) ||
    !oneOf(shipmentLifecycleStatuses, value.lifecycleStatus) ||
    !isString(value.serviceLevel) ||
    !isNumber(value.shippingFee) ||
    !isNumber(value.codAmount) ||
    !isString(value.originHubCode) ||
    !isString(value.destinationHubCode) ||
    !isNumber(value.parcelCount) ||
    !isDate(value.createdAt) ||
    !isDate(value.updatedAt)
  ) {
    return null;
  }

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

function parsePricing(value: unknown): ShipmentPricing | null {
  if (!isRecord(value)) return null;

  const stringFields = ["rateVersion", "serviceLevel", "lane"] as const;
  const numberFields = [
    "baseFee", "additionalWeightFee", "areaSurcharge", "codFee",
    "insuranceFee", "shippingFee", "codAmount", "declaredValue",
    "estimatedMinDays", "estimatedMaxDays",
  ] as const;

  if (
    !isUuid(value.quoteId) ||
    !isUuid(value.quoteRequestId) ||
    !stringFields.every((key) => isString(value[key])) ||
    !numberFields.every((key) => isNumber(value[key])) ||
    !isDate(value.quoteExpiresAt)
  ) return null;

  return value as ShipmentPricing;
}

function parseRouteLeg(value: unknown): ShipmentRouteLeg | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !Number.isInteger(value.sequence) ||
    !isNullableUuid(value.capacityReservationId) ||
    !isUuid(value.laneId) ||
    !isString(value.laneCode) ||
    !isUuid(value.fromHubId) ||
    !isString(value.fromHubCode) ||
    !isUuid(value.toHubId) ||
    !isString(value.toHubCode) ||
    !isString(value.transportMode) ||
    !isDateOnly(value.serviceDate) ||
    !isDate(value.departureAt) ||
    !isDate(value.arrivalAt) ||
    !isNumber(value.estimatedTransitMinutes) ||
    !isNullableNumber(value.distanceKm) ||
    !isNumber(value.reservedWeightKg) ||
    !oneOf(shipmentRouteLegStatuses, value.status)
  ) return null;

  return value as ShipmentRouteLeg;
}

function parseRouting(value: unknown): ShipmentRouting | null {
  if (!isRecord(value) || !Array.isArray(value.legs)) return null;
  const uuidFields = [
    "originServiceAreaId", "originHubId", "originGatewayHubId",
    "destinationServiceAreaId", "destinationHubId", "destinationGatewayHubId",
  ] as const;
  const codeFields = [
    "originHubCode", "originGatewayHubCode",
    "destinationHubCode", "destinationGatewayHubCode",
  ] as const;
  const legs = value.legs.map(parseRouteLeg);

  if (
    !uuidFields.every((key) => isUuid(value[key])) ||
    !codeFields.every((key) => isString(value[key])) ||
    !Number.isInteger(value.routeRevision) ||
    !isNullableUuid(value.capacityReservationBatchId) ||
    !isNumber(value.reservedWeightKg) ||
    !oneOf(shipmentRoutingStatuses, value.status) ||
    !isNullableDate(value.readyAt) ||
    !isNullableDate(value.estimatedDeliveryAt) ||
    !isNullableNumber(value.estimatedTransitMinutes) ||
    !isNullableNumber(value.distanceKm) ||
    !legs.every((leg): leg is ShipmentRouteLeg => leg !== null)
  ) return null;

  return { ...value, legs } as ShipmentRouting;
}

function parseParcel(value: unknown): Parcel | null {
  if (!isRecord(value)) return null;
  const numberFields = [
    "sequence", "quantity", "actualWeightKg", "volumetricWeightKg",
    "chargeableWeightKg", "lengthCm", "widthCm", "heightCm", "version",
  ] as const;

  if (
    !isUuid(value.id) ||
    !isString(value.code) ||
    !isString(value.description) ||
    !numberFields.every((key) => isNumber(value[key])) ||
    !oneOf(goodsCategories, value.category) ||
    typeof value.isFragile !== "boolean" ||
    !oneOf(parcelStatuses, value.legacyStatus) ||
    !oneOf(parcelStages, value.stage) ||
    !oneOf(parcelFlowDirections, value.flowDirection) ||
    !oneOf(parcelLocationTypes, value.currentLocationType) ||
    !isNullableUuid(value.currentHubId) ||
    !isNullableUuid(value.currentRouteLegId) ||
    !isNullableUuid(value.currentAssignmentId) ||
    !oneOf(parcelCustodyTypes, value.custodyType) ||
    !isNullableUuid(value.custodyReferenceId) ||
    !isDate(value.updatedAt)
  ) return null;

  return {
    id: value.id,
    code: value.code,
    sequence: value.sequence as number,
    description: value.description,
    quantity: value.quantity as number,
    category: value.category,
    isFragile: value.isFragile,
    actualWeightKg: value.actualWeightKg as number,
    volumetricWeightKg: value.volumetricWeightKg as number,
    chargeableWeightKg: value.chargeableWeightKg as number,
    lengthCm: value.lengthCm as number,
    widthCm: value.widthCm as number,
    heightCm: value.heightCm as number,
    status: value.legacyStatus,
    stage: value.stage,
    flowDirection: value.flowDirection,
    currentLocationType: value.currentLocationType,
    currentHubId: value.currentHubId,
    currentRouteLegId: value.currentRouteLegId,
    currentAssignmentId: value.currentAssignmentId,
    custodyType: value.custodyType,
    custodyReferenceId: value.custodyReferenceId,
    version: value.version as number,
    updatedAt: value.updatedAt,
  };
}

function parseEvent(value: unknown): ShipmentEvent | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !isNullableUuid(value.parcelId) ||
    !oneOf(shipmentStatuses, value.shipmentStatus) ||
    !(value.parcelStage === null || oneOf(parcelStages, value.parcelStage)) ||
    !isString(value.code) ||
    !isString(value.description) ||
    !isNullableUuid(value.actorUserId) ||
    !isNullableUuid(value.hubId) ||
    !isNullableString(value.locationName) ||
    !isNullableUuid(value.routeLegId) ||
    !isNullableUuid(value.assignmentId) ||
    !isNullableUuid(value.scanId) ||
    !isDate(value.occurredAt) ||
    !isDate(value.recordedAt)
  ) return null;

  return {
    id: value.id,
    parcelId: value.parcelId,
    status: value.shipmentStatus,
    parcelStage: value.parcelStage,
    code: value.code,
    description: value.description,
    actorUserId: value.actorUserId,
    hubId: value.hubId,
    locationName: value.locationName,
    routeLegId: value.routeLegId,
    assignmentId: value.assignmentId,
    scanId: value.scanId,
    occurredAt: value.occurredAt,
    recordedAt: value.recordedAt,
  };
}

function parseScan(value: unknown): ParcelScan | null {
  if (
    !isRecord(value) ||
    !isUuid(value.scanId) ||
    !isUuid(value.parcelId) ||
    !oneOf(parcelScanActions, value.action) ||
    !isUuid(value.actorUserId) ||
    !oneOf(parcelScanSources, value.source) ||
    !oneOf(parcelScanOutcomes, value.outcome) ||
    !isNullableUuid(value.hubId) ||
    !isNullableUuid(value.routeLegId) ||
    !isNullableUuid(value.assignmentId) ||
    !isNullableString(value.deviceId) ||
    !isNullableNumber(value.latitude) ||
    !isNullableNumber(value.longitude) ||
    !isNullableString(value.rejectionCode) ||
    !isDate(value.occurredAt) ||
    !isDate(value.receivedAt)
  ) return null;

  return value as ParcelScan;
}

export function parseShipment(value: unknown): Shipment | null {
  if (!isRecord(value)) return null;
  const sender = parseAddress(value.sender);
  const recipient = parseAddress(value.recipient);
  const pricing = parsePricing(value.pricing);
  const routing = parseRouting(value.routing);
  const parcels = Array.isArray(value.parcels) ? value.parcels.map(parseParcel) : [];
  const events = Array.isArray(value.events) ? value.events.map(parseEvent) : [];
  const scans = Array.isArray(value.scans) ? value.scans.map(parseScan) : [];

  if (
    !isUuid(value.id) ||
    !isString(value.trackingCode) ||
    !isUuid(value.merchantId) ||
    !isNullableString(value.merchantReference) ||
    !oneOf(shipmentStatuses, value.status) ||
    !oneOf(shipmentLifecycleStatuses, value.lifecycleStatus) ||
    !isNumber(value.version) ||
    !sender ||
    !recipient ||
    (value.shippingFeePayer !== "Sender" && value.shippingFeePayer !== "Recipient") ||
    !pricing ||
    !routing ||
    !Array.isArray(value.parcels) ||
    !parcels.every((parcel): parcel is Parcel => parcel !== null) ||
    !Array.isArray(value.events) ||
    !events.every((event): event is ShipmentEvent => event !== null) ||
    !Array.isArray(value.scans) ||
    !scans.every((scan): scan is ParcelScan => scan !== null) ||
    !isNullableString(value.note) ||
    !isNullableString(value.cancellationReason) ||
    !isNullableDate(value.cancelledAt) ||
    !isNullableDate(value.completedAt) ||
    !isDate(value.createdAt) ||
    !isDate(value.updatedAt)
  ) return null;

  return {
    id: value.id,
    trackingCode: value.trackingCode,
    merchantId: value.merchantId,
    merchantReference: value.merchantReference,
    status: value.status,
    lifecycleStatus: value.lifecycleStatus,
    version: value.version as number,
    sender,
    recipient,
    shippingFeePayer: value.shippingFeePayer,
    pricing,
    routing,
    parcels,
    events,
    scans,
    note: value.note,
    cancellationReason: value.cancellationReason,
    cancelledAt: value.cancelledAt,
    completedAt: value.completedAt,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function parsePublicTracking(value: unknown): PublicTracking | null {
  if (!isRecord(value) || !isRecord(value.origin) || !isRecord(value.destination)) {
    return null;
  }

  if (
    !isString(value.trackingCode) ||
    !isNullableString(value.parcelCode) ||
    !isString(value.status) ||
    !isString(value.serviceLevel) ||
    !isString(value.origin.provinceCode) ||
    !isString(value.origin.wardCode) ||
    !isString(value.destination.provinceCode) ||
    !isString(value.destination.wardCode) ||
    !isNullableString(value.currentLocation) ||
    !isDate(value.estimatedDeliveryFrom) ||
    !isDate(value.estimatedDeliveryTo) ||
    !isNumber(value.parcelCount) ||
    !Array.isArray(value.timeline)
  ) return null;

  const timeline = value.timeline.map((item) => {
    if (
      !isRecord(item) ||
      !isString(item.status) ||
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
    !/^0\d{9}$/.test(value.contactPhone.trim()) ||
    !validText(value.addressLine, 500) ||
    !validText(value.provinceCode, 20) ||
    !validText(value.wardCode, 20)
  ) return null;

  return {
    contactName: value.contactName.trim(),
    contactPhone: value.contactPhone.trim(),
    addressLine: value.addressLine.trim(),
    provinceCode: value.provinceCode.trim(),
    wardCode: value.wardCode.trim(),
  };
}

export function parseCreateShipmentInput(value: unknown): CreateShipmentInput | null {
  if (!isRecord(value) || !isUuid(value.quoteId)) return null;
  const sender = parseInputAddress(value.sender);
  const recipient = parseInputAddress(value.recipient);

  if (
    !sender ||
    !recipient ||
    (value.shippingFeePayer !== "Sender" && value.shippingFeePayer !== "Recipient") ||
    !(value.merchantReference === null || (isString(value.merchantReference) && value.merchantReference.trim().length <= 100)) ||
    !(value.note === null || (isString(value.note) && value.note.trim().length <= 1000)) ||
    !Array.isArray(value.parcels) ||
    value.parcels.length < 1 ||
    value.parcels.length > 20
  ) return null;

  const parcels = value.parcels.map((item) => {
    if (
      !isRecord(item) ||
      !validText(item.description, 500) ||
      !Number.isInteger(item.quantity) ||
      (item.quantity as number) < 1 ||
      !oneOf(goodsCategories, item.category) ||
      typeof item.isFragile !== "boolean"
    ) return null;
    return {
      description: item.description.trim(),
      quantity: item.quantity as number,
      category: item.category,
      isFragile: item.isFragile,
    };
  });

  if (!parcels.every((parcel): parcel is ParcelContentsInput => parcel !== null)) return null;

  return {
    quoteId: value.quoteId,
    merchantReference: isString(value.merchantReference) && value.merchantReference.trim()
      ? value.merchantReference.trim()
      : null,
    sender,
    recipient,
    shippingFeePayer: value.shippingFeePayer,
    parcels,
    note: isString(value.note) && value.note.trim() ? value.note.trim() : null,
  };
}

export function parseUpdateShipmentInput(value: unknown): UpdateShipmentInput | null {
  if (
    !isRecord(value) ||
    !Number.isInteger(value.version) ||
    (value.version as number) < 1 ||
    !(
      value.merchantReference === null ||
      (isString(value.merchantReference) && value.merchantReference.trim().length <= 100)
    ) ||
    !(
      value.note === null ||
      (isString(value.note) && value.note.trim().length <= 1000)
    )
  ) return null;

  return {
    merchantReference: isString(value.merchantReference) && value.merchantReference.trim()
      ? value.merchantReference.trim()
      : null,
    note: isString(value.note) && value.note.trim() ? value.note.trim() : null,
    version: value.version as number,
  };
}

export function isShipmentId(value: string) {
  return isUuid(value);
}

export function isTrackingCode(value: string) {
  return /^PAVEX[A-Z0-9]{16}(?:-\d{2})?$/.test(value.trim().toUpperCase());
}

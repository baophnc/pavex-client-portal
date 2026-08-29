export type ServiceLevel = "Standard" | "Express";
export type LaneType = "Local" | "Regional" | "National";

export type PricingParcelInput = {
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
};

export type PricingQuoteInput = {
  originProvinceCode: string;
  originWardCode: string;
  destinationProvinceCode: string;
  destinationWardCode: string;
  codAmount: number;
  declaredValue: number;
  parcels?: PricingParcelInput[];
  /** Legacy single-parcel fields kept for older shipment callers. */
  weightKg?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
};

export type PricingOption = {
  quoteId: string;
  serviceLevel: ServiceLevel;
  baseFee: number;
  additionalWeightFee: number;
  areaSurcharge: number;
  codFee: number;
  insuranceFee: number;
  total: number;
  estimatedMinDays: number;
  estimatedMaxDays: number;
};

export type PricingQuote = {
  requestId: string;
  rateVersion: string;
  lane: LaneType;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  parcelCount: number;
  expiresAt: string;
  options: PricingOption[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

function parseOption(value: unknown): PricingOption | null {
  if (
    !isRecord(value) ||
    !isUuid(value.quoteId) ||
    (value.serviceLevel !== "Standard" && value.serviceLevel !== "Express") ||
    !isFiniteNumber(value.baseFee) ||
    !isFiniteNumber(value.additionalWeightFee) ||
    !isFiniteNumber(value.areaSurcharge) ||
    !isFiniteNumber(value.codFee) ||
    !isFiniteNumber(value.insuranceFee) ||
    !isFiniteNumber(value.total) ||
    !isFiniteNumber(value.estimatedMinDays) ||
    !isFiniteNumber(value.estimatedMaxDays)
  ) {
    return null;
  }

  return {
    quoteId: value.quoteId,
    serviceLevel: value.serviceLevel,
    baseFee: value.baseFee,
    additionalWeightFee: value.additionalWeightFee,
    areaSurcharge: value.areaSurcharge,
    codFee: value.codFee,
    insuranceFee: value.insuranceFee,
    total: value.total,
    estimatedMinDays: value.estimatedMinDays,
    estimatedMaxDays: value.estimatedMaxDays,
  };
}

export function parsePricingQuote(value: unknown): PricingQuote | null {
  if (
    !isRecord(value) ||
    !isUuid(value.requestId) ||
    typeof value.rateVersion !== "string" ||
    !["Local", "Regional", "National"].includes(String(value.lane)) ||
    !isFiniteNumber(value.actualWeightKg) ||
    !isFiniteNumber(value.volumetricWeightKg) ||
    !isFiniteNumber(value.chargeableWeightKg) ||
    !isFiniteNumber(value.parcelCount) ||
    typeof value.expiresAt !== "string" ||
    !Array.isArray(value.options)
  ) {
    return null;
  }

  const options = value.options.map(parseOption);

  if (
    options.length !== 2 ||
    !options.every((option): option is PricingOption => option !== null)
  ) {
    return null;
  }

  return {
    requestId: value.requestId,
    rateVersion: value.rateVersion,
    lane: value.lane as LaneType,
    actualWeightKg: value.actualWeightKg,
    volumetricWeightKg: value.volumetricWeightKg,
    chargeableWeightKg: value.chargeableWeightKg,
    parcelCount: value.parcelCount,
    expiresAt: value.expiresAt,
    options,
  };
}

function parseParcel(value: unknown): PricingParcelInput | null {
  if (!isRecord(value)) return null;

  const metrics = [
    value.weightKg,
    value.lengthCm,
    value.widthCm,
    value.heightCm,
  ];

  if (!metrics.every(isFiniteNumber)) return null;

  return {
    weightKg: value.weightKg as number,
    lengthCm: value.lengthCm as number,
    widthCm: value.widthCm as number,
    heightCm: value.heightCm as number,
  };
}

export function parsePricingQuoteInput(value: unknown): PricingQuoteInput | null {
  if (!isRecord(value)) {
    return null;
  }

  const locationFields = [
    value.originProvinceCode,
    value.originWardCode,
    value.destinationProvinceCode,
    value.destinationWardCode,
  ];

  if (
    !locationFields.every(
      (field) =>
        typeof field === "string" &&
        field.trim().length > 0 &&
        field.trim().length <= 20,
    ) ||
    !isFiniteNumber(value.codAmount) ||
    !isFiniteNumber(value.declaredValue)
  ) {
    return null;
  }

  let parcels: PricingParcelInput[] | undefined;

  if (value.parcels !== undefined) {
    if (
      !Array.isArray(value.parcels) ||
      value.parcels.length < 1 ||
      value.parcels.length > 20
    ) {
      return null;
    }

    const parsedParcels = value.parcels.map(parseParcel);
    if (
      !parsedParcels.every(
        (parcel): parcel is PricingParcelInput => parcel !== null,
      )
    ) {
      return null;
    }
    parcels = parsedParcels;
  }

  const legacyValues = [
    value.weightKg,
    value.lengthCm,
    value.widthCm,
    value.heightCm,
  ];
  const hasAnyLegacyValue = legacyValues.some((field) => field !== undefined);
  const hasAllLegacyValues = legacyValues.every(isFiniteNumber);

  if (!parcels && !hasAllLegacyValues) {
    return null;
  }

  if (hasAnyLegacyValue && !hasAllLegacyValues) {
    return null;
  }

  return {
    originProvinceCode: (value.originProvinceCode as string).trim(),
    originWardCode: (value.originWardCode as string).trim(),
    destinationProvinceCode: (value.destinationProvinceCode as string).trim(),
    destinationWardCode: (value.destinationWardCode as string).trim(),
    codAmount: value.codAmount as number,
    declaredValue: value.declaredValue as number,
    ...(parcels ? { parcels } : {}),
    ...(hasAllLegacyValues
      ? {
          weightKg: value.weightKg as number,
          lengthCm: value.lengthCm as number,
          widthCm: value.widthCm as number,
          heightCm: value.heightCm as number,
        }
      : {}),
  };
}

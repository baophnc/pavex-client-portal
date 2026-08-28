export type MerchantStatus =
  | "PendingVerification"
  | "Active"
  | "Suspended"
  | "Rejected";

export type MerchantProfile = {
  id: string;
  businessName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string | null;
  taxCode: string | null;
  status: MerchantStatus;
  statusReason: string | null;
  statusChangedAt: string;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MerchantProfileInput = {
  businessName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string | null;
  taxCode: string | null;
};

export type MerchantPickupAddress = {
  id: string;
  name: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  provinceCode: string;
  wardCode: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === "string" || value === null;
}

function parseMerchantStatus(value: unknown): MerchantStatus | null {
  if (value === "PendingVerification" || value === "PENDING_VERIFICATION") {
    return "PendingVerification";
  }

  if (value === "Active" || value === "ACTIVE") {
    return "Active";
  }

  if (value === "Suspended" || value === "SUSPENDED") {
    return "Suspended";
  }

  if (value === "Rejected" || value === "REJECTED") {
    return "Rejected";
  }

  return null;
}

function optionalTrimmedString(value: unknown, maxLength: number) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const result = value.trim();
  return result.length <= maxLength ? result || null : undefined;
}

export function parseMerchantProfileInput(
  value: unknown,
): MerchantProfileInput | null {
  if (!isRecord(value)) {
    return null;
  }

  const businessName =
    typeof value.businessName === "string" ? value.businessName.trim() : "";
  const contactName =
    typeof value.contactName === "string" ? value.contactName.trim() : "";
  const contactPhone =
    typeof value.contactPhone === "string" ? value.contactPhone.trim() : "";
  const contactEmail = optionalTrimmedString(value.contactEmail, 320);
  const taxCode = optionalTrimmedString(value.taxCode, 50);

  if (
    businessName.length === 0 ||
    businessName.length > 255 ||
    contactName.length === 0 ||
    contactName.length > 200 ||
    !/^[0-9+().\s-]{8,30}$/.test(contactPhone) ||
    contactEmail === undefined ||
    (contactEmail !== null && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) ||
    taxCode === undefined
  ) {
    return null;
  }

  return {
    businessName,
    contactName,
    contactPhone,
    contactEmail,
    taxCode,
  };
}

export function parseMerchantProfile(value: unknown): MerchantProfile | null {
  if (!isRecord(value)) {
    return null;
  }

  const status = parseMerchantStatus(value.status);
  const statusReason =
    isNullableString(value.statusReasonDetail) && value.statusReasonDetail
      ? value.statusReasonDetail
      : isNullableString(value.statusReason)
        ? value.statusReason
        : isNullableString(value.statusReasonCode)
          ? value.statusReasonCode
          : undefined;

  if (
    typeof value.id !== "string" ||
    typeof value.businessName !== "string" ||
    typeof value.contactName !== "string" ||
    typeof value.contactPhone !== "string" ||
    !isNullableString(value.contactEmail) ||
    !isNullableString(value.taxCode) ||
    !status ||
    statusReason === undefined ||
    typeof value.statusChangedAt !== "string" ||
    !isNullableString(value.verifiedAt) ||
    typeof value.createdAt !== "string" ||
    typeof value.updatedAt !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    businessName: value.businessName,
    contactName: value.contactName,
    contactPhone: value.contactPhone,
    contactEmail: value.contactEmail,
    taxCode: value.taxCode,
    status,
    statusReason,
    statusChangedAt: value.statusChangedAt,
    verifiedAt: value.verifiedAt,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

function parseMerchantPickupAddress(
  value: unknown,
): MerchantPickupAddress | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.contactName !== "string" ||
    typeof value.contactPhone !== "string" ||
    typeof value.addressLine !== "string" ||
    typeof value.provinceCode !== "string" ||
    typeof value.wardCode !== "string" ||
    typeof value.isDefault !== "boolean" ||
    typeof value.createdAt !== "string" ||
    typeof value.updatedAt !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    name: value.name,
    contactName: value.contactName,
    contactPhone: value.contactPhone,
    addressLine: value.addressLine,
    provinceCode: value.provinceCode,
    wardCode: value.wardCode,
    isDefault: value.isDefault,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function parseMerchantPickupAddresses(
  value: unknown,
): MerchantPickupAddress[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const addresses = value.map(parseMerchantPickupAddress);

  return addresses.every(
    (address): address is MerchantPickupAddress => address !== null,
  )
    ? addresses
    : null;
}

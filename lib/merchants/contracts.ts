import { isShipmentPhone, normalizeShipmentPhone } from "@/lib/shipments/phone";

export type MerchantStatus =
  | "PendingVerification"
  | "Active"
  | "Suspended"
  | "Rejected";

export type MerchantBusinessType = "INDIVIDUAL" | "HOUSEHOLD" | "COMPANY";

export const merchantBusinessTypes: { value: MerchantBusinessType; label: string }[] = [
  { value: "INDIVIDUAL", label: "Cá nhân bán hàng online" },
  { value: "HOUSEHOLD", label: "Hộ kinh doanh" },
  { value: "COMPANY", label: "Doanh nghiệp" },
];

/** What a shop tells about its business; optional, and helps the hub approve it faster. */
export type MerchantBusinessDetails = {
  businessType: MerchantBusinessType | null;
  registrationNumber: string | null;
  representativeName: string | null;
  registeredAddress: string | null;
  salesChannel: string | null;
  productCategory: string | null;
  expectedMonthlyOrders: number | null;
};

export type MerchantProfile = {
  id: string;
  businessName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string | null;
  taxCode: string | null;
  details: MerchantBusinessDetails;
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
} & Partial<MerchantBusinessDetails>;

export type MerchantPickupAddressInput = {
  name: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  provinceCode: string;
  wardCode: string;
  isDefault: boolean;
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
  const businessType = value.businessType === null || value.businessType === undefined || value.businessType === ""
    ? null
    : merchantBusinessTypes.some((item) => item.value === value.businessType)
      ? (value.businessType as MerchantBusinessType)
      : undefined;
  const registrationNumber = optionalTrimmedString(value.registrationNumber, 50);
  const representativeName = optionalTrimmedString(value.representativeName, 200);
  const registeredAddress = optionalTrimmedString(value.registeredAddress, 500);
  const salesChannel = optionalTrimmedString(value.salesChannel, 500);
  const productCategory = optionalTrimmedString(value.productCategory, 100);
  const expectedMonthlyOrders = value.expectedMonthlyOrders === null || value.expectedMonthlyOrders === undefined || value.expectedMonthlyOrders === ""
    ? null
    : Number.isInteger(value.expectedMonthlyOrders) && (value.expectedMonthlyOrders as number) >= 0 && (value.expectedMonthlyOrders as number) <= 10_000_000
      ? (value.expectedMonthlyOrders as number)
      : undefined;

  if (
    businessType === undefined ||
    registrationNumber === undefined ||
    representativeName === undefined ||
    registeredAddress === undefined ||
    salesChannel === undefined ||
    productCategory === undefined ||
    expectedMonthlyOrders === undefined
  ) {
    return null;
  }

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
    businessType,
    registrationNumber,
    representativeName,
    registeredAddress,
    salesChannel,
    productCategory,
    expectedMonthlyOrders,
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
    details: {
      businessType: merchantBusinessTypes.some((item) => item.value === value.businessType) ? (value.businessType as MerchantBusinessType) : null,
      registrationNumber: typeof value.registrationNumber === "string" ? value.registrationNumber : null,
      representativeName: typeof value.representativeName === "string" ? value.representativeName : null,
      registeredAddress: typeof value.registeredAddress === "string" ? value.registeredAddress : null,
      salesChannel: typeof value.salesChannel === "string" ? value.salesChannel : null,
      productCategory: typeof value.productCategory === "string" ? value.productCategory : null,
      expectedMonthlyOrders: typeof value.expectedMonthlyOrders === "number" ? value.expectedMonthlyOrders : null,
    },
    status,
    statusReason,
    statusChangedAt: value.statusChangedAt,
    verifiedAt: value.verifiedAt,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function parseMerchantPickupAddress(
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


export function parseMerchantPickupAddressInput(
  value: unknown,
): MerchantPickupAddressInput | null {
  if (!isRecord(value)) {
    return null;
  }

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const contactName =
    typeof value.contactName === "string" ? value.contactName.trim() : "";
  const contactPhone =
    typeof value.contactPhone === "string" ? value.contactPhone.trim() : "";
  const addressLine =
    typeof value.addressLine === "string" ? value.addressLine.trim() : "";
  const provinceCode =
    typeof value.provinceCode === "string" ? value.provinceCode.trim() : "";
  const wardCode =
    typeof value.wardCode === "string" ? value.wardCode.trim() : "";

  if (
    name.length === 0 ||
    name.length > 100 ||
    contactName.length === 0 ||
    contactName.length > 200 ||
    !isShipmentPhone(contactPhone) ||
    addressLine.length === 0 ||
    addressLine.length > 500 ||
    provinceCode.length === 0 ||
    provinceCode.length > 20 ||
    wardCode.length === 0 ||
    wardCode.length > 20 ||
    typeof value.isDefault !== "boolean"
  ) {
    return null;
  }

  return {
    name,
    contactName,
    contactPhone: normalizeShipmentPhone(contactPhone),
    addressLine,
    provinceCode,
    wardCode,
    isDefault: value.isDefault,
  };
}

export function isMerchantPickupAddressId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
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

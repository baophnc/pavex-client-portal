export type Province = {
  code: string;
  name: string;
  fullName: string;
};

export type Ward = {
  code: string;
  name: string;
  fullName: string;
};

export type UserAddress = {
  id: string;
  label: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  provinceCode: string;
  wardCode: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AddressInput = {
  label: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  provinceCode: string;
  wardCode: string;
};

export type CreateAddressInput = AddressInput & {
  isDefault: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function trimmedString(value: unknown, maxLength: number) {
  if (typeof value !== "string") {
    return null;
  }

  const result = value.trim();
  return result.length > 0 && result.length <= maxLength ? result : null;
}

function parseAddressFields(value: unknown): AddressInput | null {
  if (!isRecord(value)) {
    return null;
  }

  const label = trimmedString(value.label, 100);
  const contactName = trimmedString(value.contactName, 200);
  const contactPhone = trimmedString(value.contactPhone, 30);
  const addressLine = trimmedString(value.addressLine, 500);
  const provinceCode = trimmedString(value.provinceCode, 20);
  const wardCode = trimmedString(value.wardCode, 20);

  if (
    !label ||
    !contactName ||
    !contactPhone ||
    !addressLine ||
    !provinceCode ||
    !wardCode ||
    !/^[0-9+().\s-]{8,30}$/.test(contactPhone)
  ) {
    return null;
  }

  return {
    label,
    contactName,
    contactPhone,
    addressLine,
    provinceCode,
    wardCode,
  };
}

export function parseCreateAddressInput(value: unknown): CreateAddressInput | null {
  const fields = parseAddressFields(value);

  if (!fields || !isRecord(value) || typeof value.isDefault !== "boolean") {
    return null;
  }

  return { ...fields, isDefault: value.isDefault };
}

export function parseUpdateAddressInput(value: unknown): AddressInput | null {
  return parseAddressFields(value);
}

function parseLocation(value: unknown): Province | null {
  if (
    !isRecord(value) ||
    typeof value.code !== "string" ||
    typeof value.name !== "string" ||
    typeof value.fullName !== "string"
  ) {
    return null;
  }

  return {
    code: value.code,
    name: value.name,
    fullName: value.fullName,
  };
}

export function parseProvinces(value: unknown): Province[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const provinces = value.map(parseLocation);
  return provinces.every((province): province is Province => province !== null)
    ? provinces
    : null;
}

export function parseWards(value: unknown): Ward[] | null {
  const locations = parseProvinces(value);
  return locations?.map(({ code, name, fullName }) => ({ code, name, fullName })) ?? null;
}

export function parseUserAddress(value: unknown): UserAddress | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.label !== "string" ||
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
    label: value.label,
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

export function parseCreatedUserAddress(value: unknown): UserAddress | null {
  if (!isRecord(value) || typeof value.createdAt !== "string") {
    return null;
  }

  return parseUserAddress({
    ...value,
    updatedAt:
      typeof value.updatedAt === "string" ? value.updatedAt : value.createdAt,
  });
}

export function parseUserAddresses(value: unknown): UserAddress[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const addresses = value.map(parseUserAddress);
  return addresses.every((address): address is UserAddress => address !== null)
    ? addresses
    : null;
}

export function isAddressId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

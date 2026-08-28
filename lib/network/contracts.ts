export const publicHubTypes = [
  "RegionalGateway",
  "Provincial",
  "Local",
] as const;

export type PublicHubType = (typeof publicHubTypes)[number];

export type PublicHub = {
  id: string;
  code: string;
  name: string;
  type: PublicHubType;
  addressLine: string;
  provinceCode: string;
  wardCode: string;
};

export type PublicHubPage = {
  items: PublicHub[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
}

function parsePublicHub(value: unknown): PublicHub | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    typeof value.code !== "string" ||
    typeof value.name !== "string" ||
    !publicHubTypes.includes(value.type as PublicHubType) ||
    typeof value.addressLine !== "string" ||
    typeof value.provinceCode !== "string" ||
    typeof value.wardCode !== "string"
  ) {
    return null;
  }

  return value as PublicHub;
}

export function parsePublicHubPage(value: unknown): PublicHubPage | null {
  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    !Number.isInteger(value.total) ||
    !Number.isInteger(value.offset) ||
    !Number.isInteger(value.limit) ||
    typeof value.hasMore !== "boolean"
  ) {
    return null;
  }

  const items = value.items.map(parsePublicHub);

  if (
    !items.every((item): item is PublicHub => item !== null) ||
    (value.total as number) < 0 ||
    (value.offset as number) < 0 ||
    (value.limit as number) < 1
  ) {
    return null;
  }

  return {
    items,
    total: value.total as number,
    offset: value.offset as number,
    limit: value.limit as number,
    hasMore: value.hasMore,
  };
}

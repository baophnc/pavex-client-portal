export type ShopDayStats = {
  date: string;
  created: number;
  bookedFees: number;
  delivered: number;
  codDelivered: number;
  failed: number;
  cancelled: number;
  returned: number;
};

export type ShopOpenOrders = {
  awaitingPickup: number;
  inTransit: number;
  outForDelivery: number;
  needsAttention: number;
  returning: number;
  codPending: number;
};

export type ShopStats = {
  from: string;
  to: string;
  days: ShopDayStats[];
  open: ShopOpenOrders;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

const dayFields = ["created", "bookedFees", "delivered", "codDelivered", "failed", "cancelled", "returned"] as const;
const openFields = ["awaitingPickup", "inTransit", "outForDelivery", "needsAttention", "returning", "codPending"] as const;

function parseDay(value: unknown): ShopDayStats | null {
  if (!isRecord(value) || typeof value.date !== "string") return null;
  if (!dayFields.every((field) => isCount(value[field]))) return null;
  return value as ShopDayStats;
}

export function parseShopStats(value: unknown): ShopStats | null {
  if (
    !isRecord(value) ||
    typeof value.from !== "string" ||
    typeof value.to !== "string" ||
    !Array.isArray(value.days) ||
    !isRecord(value.open) ||
    !openFields.every((field) => isCount((value.open as Record<string, unknown>)[field]))
  ) {
    return null;
  }

  const days = value.days.map(parseDay);
  if (days.some((day) => day === null)) return null;

  return {
    from: value.from,
    to: value.to,
    days: days as ShopDayStats[],
    open: value.open as ShopOpenOrders,
  };
}

export type ShopTotals = {
  created: number;
  bookedFees: number;
  delivered: number;
  codDelivered: number;
  failed: number;
  cancelled: number;
  returned: number;
  /** Delivered out of the orders that finished in the range; null when none finished. */
  deliveryRate: number | null;
};

export function totalShopStats(days: readonly ShopDayStats[]): ShopTotals {
  const sum = (field: (typeof dayFields)[number]) =>
    days.reduce((total, day) => total + day[field], 0);
  const delivered = sum("delivered");
  const returned = sum("returned");
  const finished = delivered + returned;

  return {
    created: sum("created"),
    bookedFees: sum("bookedFees"),
    delivered,
    codDelivered: sum("codDelivered"),
    failed: sum("failed"),
    cancelled: sum("cancelled"),
    returned,
    deliveryRate: finished > 0 ? delivered / finished : null,
  };
}

export const notificationCategories = [
  "Shipment",
  "Operations",
  "Account",
  "Billing",
  "System",
] as const;

export const notificationSeverities = [
  "Info",
  "Success",
  "Warning",
  "Critical",
] as const;

export const notificationFilters = ["all", "unread", "read"] as const;

export type NotificationCategory = (typeof notificationCategories)[number];
export type NotificationSeverity = (typeof notificationSeverities)[number];
export type NotificationFilter = (typeof notificationFilters)[number];

export type UserNotification = {
  id: string;
  code: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  body: string;
  actionUrl: string | null;
  subjectType: string | null;
  subjectId: string | null;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
};

export type NotificationPage = {
  items: UserNotification[];
  nextCursor: string | null;
  unreadCount: number;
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

function isUuid(value: unknown): value is string {
  return isString(value) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isDate(value: unknown): value is string {
  return isString(value) && !Number.isNaN(Date.parse(value));
}

function isSafeActionUrl(value: unknown): value is string | null {
  return value === null ||
    (isString(value) && value.startsWith("/") && !value.startsWith("//"));
}

export function isNotificationId(value: string) {
  return isUuid(value);
}

export function parseNotification(value: unknown): UserNotification | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !isString(value.code) ||
    !isString(value.category) ||
    !isString(value.severity) ||
    !isString(value.title) ||
    !isString(value.body) ||
    !isSafeActionUrl(value.actionUrl) ||
    !isNullableString(value.subjectType) ||
    !isNullableString(value.subjectId) ||
    typeof value.isRead !== "boolean" ||
    !isDate(value.createdAt) ||
    !(value.readAt === null || isDate(value.readAt))
  ) {
    return null;
  }

  // A category or severity added on the server later reads as a plain notice instead of breaking
  // the whole inbox.
  return {
    ...(value as UserNotification),
    category: notificationCategories.includes(value.category as NotificationCategory)
      ? (value.category as NotificationCategory)
      : "System",
    severity: notificationSeverities.includes(value.severity as NotificationSeverity)
      ? (value.severity as NotificationSeverity)
      : "Info",
  };
}

export function parseNotificationPage(value: unknown): NotificationPage | null {
  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    !isNullableString(value.nextCursor) ||
    !Number.isInteger(value.unreadCount) ||
    (value.unreadCount as number) < 0
  ) {
    return null;
  }

  const items = value.items.map(parseNotification);

  return items.every((item): item is UserNotification => item !== null)
    ? {
        items,
        nextCursor: value.nextCursor,
        unreadCount: value.unreadCount as number,
      }
    : null;
}

export function parseUnreadCount(value: unknown): number | null {
  if (!isRecord(value) || !Number.isInteger(value.count)) return null;
  const count = value.count as number;
  return count >= 0 ? count : null;
}

export function parseUpdatedCount(value: unknown): number | null {
  if (!isRecord(value) || !Number.isInteger(value.updatedCount)) return null;
  const count = value.updatedCount as number;
  return count >= 0 ? count : null;
}

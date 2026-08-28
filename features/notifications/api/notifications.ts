import {
  type NotificationFilter,
  type NotificationPage,
  type UserNotification,
  parseNotification,
  parseNotificationPage,
  parseUnreadCount,
  parseUpdatedCount,
} from "@/lib/notifications/contracts";

type ErrorPayload = { error?: { code?: unknown; message?: unknown } };

export class NotificationRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "NotificationRequestError";
  }
}

async function request(path: string, init?: RequestInit) {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: init?.body === undefined
        ? init?.headers
        : { "content-type": "application/json", ...init.headers },
    });
  } catch {
    throw new NotificationRequestError(
      "Không thể kết nối máy chủ. Vui lòng thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = await response.json().catch(() => null) as unknown;

  if (!response.ok) {
    const error = payload as ErrorPayload;
    throw new NotificationRequestError(
      typeof error?.error?.message === "string"
        ? error.error.message
        : "Không thể xử lý thông báo. Vui lòng thử lại.",
      typeof error?.error?.code === "string"
        ? error.error.code
        : "REQUEST_FAILED",
      response.status,
    );
  }

  return payload;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export async function listNotifications(options: {
  filter?: NotificationFilter;
  cursor?: string;
} = {}): Promise<NotificationPage> {
  const search = new URLSearchParams({ status: options.filter ?? "all" });
  if (options.cursor) search.set("cursor", options.cursor);
  const payload = record(await request(`/api/notifications?${search}`));
  const page = parseNotificationPage(payload?.page);
  if (!page) throw invalidResponse();
  return page;
}

export async function getUnreadNotificationCount(): Promise<number> {
  const payload = record(await request("/api/notifications/unread-count"));
  const count = parseUnreadCount(payload);
  if (count === null) throw invalidResponse();
  return count;
}

export async function updateNotificationReadState(
  notificationId: string,
  isRead: boolean,
): Promise<UserNotification> {
  const payload = record(await request(
    `/api/notifications/${encodeURIComponent(notificationId)}`,
    { method: "PATCH", body: JSON.stringify({ isRead }) },
  ));
  const notification = parseNotification(payload?.notification);
  if (!notification) throw invalidResponse();
  notifyBadgeChanged();
  return notification;
}

export async function markEveryNotificationRead(): Promise<number> {
  const payload = record(await request("/api/notifications/read-all", {
    method: "POST",
  }));
  const updatedCount = parseUpdatedCount(payload);
  if (updatedCount === null) throw invalidResponse();
  notifyBadgeChanged();
  return updatedCount;
}

function notifyBadgeChanged() {
  window.dispatchEvent(new Event("pavex:notifications-updated"));
}

function invalidResponse() {
  return new NotificationRequestError(
    "Dữ liệu thông báo trả về không hợp lệ.",
    "INVALID_RESPONSE",
    502,
  );
}

import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type NotificationFilter,
  type NotificationPage,
  type UserNotification,
  parseNotification,
  parseNotificationPage,
  parseUnreadCount,
  parseUpdatedCount,
} from "./contracts";

async function readJson(response: Response) {
  try {
    return await response.json() as unknown;
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid notification data.",
      { cause },
    );
  }
}

function failureFrom(response: Response): BackendFailure {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

function bearer(accessToken: string) {
  return { authorization: `Bearer ${accessToken}` };
}

export async function getNotifications(
  accessToken: string,
  options: { filter: NotificationFilter; cursor?: string; limit?: number },
): Promise<BackendResult<NotificationPage>> {
  const search = new URLSearchParams({
    status: options.filter,
    limit: String(options.limit ?? 20),
  });
  if (options.cursor) search.set("cursor", options.cursor);

  const response = await apiFetch(`/api/v1/notifications?${search}`, {
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const page = parseNotificationPage(await readJson(response));

  if (!page) {
    throw new ApiClientError(
      "invalid-response",
      "Invalid notification list response.",
    );
  }

  return { ok: true, data: page };
}

export async function getNotificationUnreadCount(
  accessToken: string,
): Promise<BackendResult<number>> {
  const response = await apiFetch("/api/v1/notifications/unread-count", {
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const count = parseUnreadCount(await readJson(response));

  if (count === null) {
    throw new ApiClientError("invalid-response", "Invalid unread count response.");
  }

  return { ok: true, data: count };
}

export async function setNotificationReadState(
  accessToken: string,
  notificationId: string,
  isRead: boolean,
): Promise<BackendResult<UserNotification>> {
  const state = isRead ? "read" : "unread";
  const response = await apiFetch(
    `/api/v1/notifications/${encodeURIComponent(notificationId)}/${state}`,
    { method: "PATCH", headers: bearer(accessToken) },
  );

  if (!response.ok) return failureFrom(response);
  const notification = parseNotification(await readJson(response));

  if (!notification) {
    throw new ApiClientError(
      "invalid-response",
      "Invalid updated notification response.",
    );
  }

  return { ok: true, data: notification };
}

export async function markAllNotificationsRead(
  accessToken: string,
): Promise<BackendResult<number>> {
  const response = await apiFetch("/api/v1/notifications/read-all", {
    method: "POST",
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const updatedCount = parseUpdatedCount(await readJson(response));

  if (updatedCount === null) {
    throw new ApiClientError("invalid-response", "Invalid mark-all response.");
  }

  return { ok: true, data: updatedCount };
}

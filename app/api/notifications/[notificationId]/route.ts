import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { setNotificationReadState } from "@/lib/notifications/backend";
import { isNotificationId } from "@/lib/notifications/contracts";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ notificationId: string }> },
) {
  const { notificationId } = await context.params;

  if (!isNotificationId(notificationId)) return notFound();

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidState();
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("isRead" in body) ||
    typeof body.isRead !== "boolean"
  ) {
    return invalidState();
  }
  const isRead = body.isRead as boolean;

  const result = await authenticatedBackendRequest(
    request,
    "set-notification-read-state",
    (accessToken) => setNotificationReadState(
      accessToken,
      notificationId,
      isRead,
    ),
    (failure) => failure.status === 404 ? notFound() : null,
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(
    authJson({ notification: result.data }),
    result,
  );
}

function invalidState() {
  return authError(
    "INVALID_NOTIFICATION_STATE",
    "Trạng thái thông báo không hợp lệ.",
    400,
  );
}

function notFound() {
  return authError(
    "NOTIFICATION_NOT_FOUND",
    "Không tìm thấy thông báo này.",
    404,
  );
}

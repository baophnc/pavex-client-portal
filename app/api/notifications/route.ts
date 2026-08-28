import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getNotifications } from "@/lib/notifications/backend";
import {
  type NotificationFilter,
  notificationFilters,
} from "@/lib/notifications/contracts";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const rawFilter = request.nextUrl.searchParams.get("status") ?? "all";

  if (!notificationFilters.includes(rawFilter as NotificationFilter)) {
    return authError(
      "INVALID_NOTIFICATION_FILTER",
      "Bộ lọc thông báo không hợp lệ.",
      400,
    );
  }

  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;

  if (cursor && cursor.length > 500) {
    return authError("INVALID_CURSOR", "Trang thông báo không hợp lệ.", 400);
  }

  const result = await authenticatedBackendRequest(
    request,
    "get-notifications",
    (accessToken) => getNotifications(accessToken, {
      filter: rawFilter as NotificationFilter,
      cursor,
      limit: 20,
    }),
    (failure) => failure.status === 400
      ? authError("INVALID_CURSOR", "Trang thông báo không hợp lệ.", 400)
      : null,
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(
    authJson({ page: result.data }),
    result,
  );
}

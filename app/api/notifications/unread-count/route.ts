import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authJson } from "@/lib/auth/responses";
import { getNotificationUnreadCount } from "@/lib/notifications/backend";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-notification-unread-count",
    getNotificationUnreadCount,
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(
    authJson({ count: result.data }),
    result,
  );
}

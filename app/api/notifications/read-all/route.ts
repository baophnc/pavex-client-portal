import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authJson } from "@/lib/auth/responses";
import { markAllNotificationsRead } from "@/lib/notifications/backend";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "mark-all-notifications-read",
    markAllNotificationsRead,
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(
    authJson({ updatedCount: result.data }),
    result,
  );
}

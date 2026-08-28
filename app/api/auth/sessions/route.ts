import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { getActiveSessions } from "@/lib/auth/backend";
import { authJson } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "list-sessions",
    getActiveSessions,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ sessions: result.data }),
    result,
  );
}

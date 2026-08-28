import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { revokeActiveSession } from "@/lib/auth/backend";
import { isSessionId } from "@/lib/auth/contracts";
import { authEmpty, authError } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  const { sessionId } = await context.params;

  if (!isSessionId(sessionId)) {
    return sessionNotFound();
  }

  const result = await authenticatedBackendRequest(
    request,
    "revoke-session",
    (accessToken) => revokeActiveSession(accessToken, sessionId),
    (failure) => (failure.status === 404 ? sessionNotFound() : null),
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(authEmpty(), result);
}

function sessionNotFound() {
  return authError(
    "SESSION_NOT_FOUND",
    "Phiên đăng nhập này không còn hoạt động.",
    404,
  );
}

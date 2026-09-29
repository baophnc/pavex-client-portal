import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getMyStatements } from "@/lib/billing/backend";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-my-settlement-statements",
    getMyStatements,
    (failure) => failure.status === 403
      ? authError("BILLING_FORBIDDEN", "Tài khoản chưa có quyền xem đối soát Merchant.", 403)
      : null,
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ statements: result.data }), result);
}

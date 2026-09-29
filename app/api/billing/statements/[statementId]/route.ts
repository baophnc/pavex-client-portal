import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getMyStatement } from "@/lib/billing/backend";
import { isStatementId } from "@/lib/billing/contracts";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ statementId: string }> },
) {
  const { statementId } = await context.params;
  if (!isStatementId(statementId)) return notFound();

  const result = await authenticatedBackendRequest(
    request,
    "get-my-settlement-statement",
    (accessToken) => getMyStatement(accessToken, statementId),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError("BILLING_FORBIDDEN", "Tài khoản chưa có quyền xem đối soát Merchant.", 403);
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ statement: result.data }), result);
}

function notFound() {
  return authError("STATEMENT_NOT_FOUND", "Không tìm thấy kỳ đối soát này.", 404);
}

import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getMyPayoutAccount, updateMyPayoutAccount } from "@/lib/billing/backend";
import { parsePayoutAccountInput } from "@/lib/billing/contracts";

export const runtime = "nodejs";

function forbidden() {
  return authError("BILLING_FORBIDDEN", "Tài khoản chưa có quyền quản lý tài khoản nhận tiền.", 403);
}

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-my-payout-account",
    getMyPayoutAccount,
    (failure) => failure.status === 403 ? forbidden() : null,
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ account: result.data }), result);
}

export async function PUT(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const input = parsePayoutAccountInput(body);
  if (!input) {
    return authError(
      "INVALID_PAYOUT_ACCOUNT",
      "Vui lòng nhập tên ngân hàng, số tài khoản 6–20 chữ số và tên chủ tài khoản.",
      400,
    );
  }

  const result = await authenticatedBackendRequest(
    request,
    "update-my-payout-account",
    (accessToken) => updateMyPayoutAccount(accessToken, input),
    (failure) => {
      if (failure.status === 403) return forbidden();
      if (failure.status === 400) {
        return authError("INVALID_PAYOUT_ACCOUNT", "Thông tin tài khoản nhận tiền chưa hợp lệ.", 400);
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ account: result.data }), result);
}

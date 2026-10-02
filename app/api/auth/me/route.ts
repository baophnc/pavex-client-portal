import type { NextRequest } from "next/server";

import { canUseCustomerWeb } from "@/lib/account/access";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { getAccountContext } from "@/lib/account/backend";
import { revokeRefreshToken } from "@/lib/auth/backend";
import { authError, authJson } from "@/lib/auth/responses";
import { clearSessionCookies, readSessionTokens } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "current-user",
    getAccountContext,
  );

  if (!result.ok) {
    return result.response;
  }

  if (!canUseCustomerWeb(result.data.user)) {
    const session = readSessionTokens(request);
    const refreshToken =
      result.rotatedTokens?.refreshToken ?? session.refreshToken;

    if (refreshToken) {
      try {
        await revokeRefreshToken(refreshToken);
      } catch {
        console.error(
          "[auth-session] failed to revoke a session rejected by web role access.",
        );
      }
    }

    const response = authError(
      "WEB_ACCESS_DENIED",
      "Tài khoản này không được phép sử dụng website khách hàng và shop của Pavex.",
      403,
    );
    clearSessionCookies(response);
    return response;
  }

  return finalizeAuthenticatedResponse(
    authJson({
      authenticated: true,
      user: result.data.user,
      account: result.data,
    }),
    result,
  );
}

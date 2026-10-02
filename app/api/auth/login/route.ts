import type { NextRequest } from "next/server";

import {
  getCurrentUser,
  loginWithPassword,
  revokeRefreshToken,
} from "@/lib/auth/backend";
import { canUseCustomerWeb } from "@/lib/account/access";
import { parseLoginCredentials } from "@/lib/auth/contracts";
import {
  authError,
  authJson,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";
import { setSessionCookies } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError(
      "INVALID_REQUEST",
      "Dữ liệu đăng nhập không hợp lệ.",
      400,
    );
  }

  const credentials = parseLoginCredentials(body);

  if (!credentials) {
    return authError(
      "INVALID_REQUEST",
      "Vui lòng nhập tài khoản và mật khẩu hợp lệ.",
      400,
    );
  }

  try {
    const result = await loginWithPassword(credentials);

    if (!result.ok) {
      if (result.status === 428) {
        return authError(
          "EMAIL_NOT_VERIFIED",
          "Bạn cần xác minh email trước khi đăng nhập.",
          428,
        );
      }

      if (result.status === 401) {
        return authError(
          "INVALID_CREDENTIALS",
          "Tài khoản hoặc mật khẩu không chính xác.",
          401,
        );
      }

      return backendFailureResponse(result);
    }

    const userResult = await getCurrentUser(result.data.accessToken);

    if (!userResult.ok) {
      return backendFailureResponse(userResult);
    }

    if (!canUseCustomerWeb(userResult.data)) {
      await revokeRejectedSession(result.data.refreshToken);
      return authError(
        "WEB_ACCESS_DENIED",
        "Tài khoản này không được phép sử dụng website khách hàng và shop của Pavex.",
        403,
      );
    }

    const response = authJson({
      authenticated: true,
      user: userResult.data,
    });
    setSessionCookies(response, result.data);

    return response;
  } catch (error) {
    return infrastructureErrorResponse(error, "login");
  }
}

async function revokeRejectedSession(refreshToken: string) {
  try {
    await revokeRefreshToken(refreshToken);
  } catch {
    console.error("[auth-session] failed to revoke a rejected login session.");
  }
}

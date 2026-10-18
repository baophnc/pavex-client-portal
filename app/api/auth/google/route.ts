import type { NextRequest } from "next/server";

import {
  getCurrentUser,
  loginWithGoogle,
  revokeRefreshToken,
} from "@/lib/auth/backend";
import { canUseCustomerWeb } from "@/lib/account/access";
import { parseGoogleIdToken } from "@/lib/auth/contracts";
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
    return invalidRequest();
  }

  const idToken = parseGoogleIdToken(body);

  if (!idToken) {
    return invalidRequest();
  }

  try {
    const result = await loginWithGoogle(idToken);

    if (!result.ok) {
      if (result.upstreamCode === "invalid_google_token") {
        return authError(
          "INVALID_GOOGLE_TOKEN",
          "Không thể xác minh tài khoản Google này. Vui lòng thử lại.",
          401,
        );
      }

      if (result.upstreamCode === "external_identity_link_required") {
        return authError(
          "GOOGLE_LINK_REQUIRED",
          "Email này đã có tài khoản Pavex. Hãy đăng nhập bằng mật khẩu trước khi liên kết Google.",
          409,
        );
      }

      if (result.upstreamCode === "google_email_not_authoritative") {
        return authError(
          "GOOGLE_EMAIL_NOT_TRUSTED",
          "Google chưa xác nhận email này đủ điều kiện để tạo tài khoản tự động.",
          400,
        );
      }

      if (result.upstreamCode === "google_authentication_not_configured") {
        return authError(
          "GOOGLE_NOT_CONFIGURED",
          "Đăng nhập bằng Google tạm thời chưa dùng được. Vui lòng đăng nhập bằng email.",
          503,
        );
      }

      if (result.status === 401) {
        return authError(
          "GOOGLE_AUTH_FAILED",
          "Google không thể xác minh tài khoản này. Vui lòng thử lại.",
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
    return infrastructureErrorResponse(error, "google-login");
  }
}

function invalidRequest() {
  return authError(
    "INVALID_GOOGLE_CREDENTIAL",
    "Thông tin xác thực Google không hợp lệ.",
    400,
  );
}

async function revokeRejectedSession(refreshToken: string) {
  try {
    await revokeRefreshToken(refreshToken);
  } catch {
    console.error("[auth-session] failed to revoke a rejected Google session.");
  }
}

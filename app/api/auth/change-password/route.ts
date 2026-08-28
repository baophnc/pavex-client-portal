import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
} from "@/lib/auth/authenticated-backend";
import { changePassword } from "@/lib/auth/backend";
import { parseChangePasswordInput } from "@/lib/auth/contracts";
import { authError, authJson } from "@/lib/auth/responses";
import { clearSessionCookies } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidPasswordResponse();
  }

  const input = parseChangePasswordInput(body);

  if (!input) {
    return invalidPasswordResponse();
  }

  const result = await authenticatedBackendRequest(
    request,
    "change-password",
    (accessToken) => changePassword(accessToken, input),
    (failure) => {
      if (failure.status === 400) {
        return authError(
          "CHANGE_PASSWORD_REJECTED",
          "Mật khẩu hiện tại không chính xác hoặc mật khẩu mới không hợp lệ.",
          400,
        );
      }

      return null;
    },
  );

  if (!result.ok) {
    return result.response;
  }

  const response = authJson({
    changed: true,
    reauthenticationRequired: true,
  });

  // The Identity API revokes every refresh session after a password change.
  // Clear this browser's cookies as well so the UI cannot keep a stale session.
  clearSessionCookies(response);

  return response;
}

function invalidPasswordResponse() {
  return authError(
    "INVALID_PASSWORD_CHANGE",
    "Vui lòng kiểm tra mật khẩu hiện tại và yêu cầu của mật khẩu mới.",
    400,
  );
}

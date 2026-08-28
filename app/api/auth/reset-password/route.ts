import type { NextRequest } from "next/server";

import { resetCustomerPassword } from "@/lib/auth/backend";
import { parseResetPasswordInput } from "@/lib/auth/contracts";
import {
  authError,
  authJson,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";

export const runtime = "nodejs";

const INVALID_TOKEN_MESSAGE =
  "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError("INVALID_RESET_REQUEST", INVALID_TOKEN_MESSAGE, 400);
  }

  const input = parseResetPasswordInput(body);

  if (!input) {
    return authError(
      "INVALID_RESET_REQUEST",
      "Liên kết hoặc mật khẩu mới chưa đáp ứng yêu cầu.",
      400,
    );
  }

  try {
    const result = await resetCustomerPassword(input);

    if (!result.ok) {
      if (result.status === 400) {
        return authError("INVALID_RESET_TOKEN", INVALID_TOKEN_MESSAGE, 400);
      }

      return backendFailureResponse(result);
    }

    return authJson({ reset: true });
  } catch (error) {
    return infrastructureErrorResponse(error, "reset-password");
  }
}

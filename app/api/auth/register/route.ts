import type { NextRequest } from "next/server";

import { registerCustomer } from "@/lib/auth/backend";
import { parseRegistrationInput } from "@/lib/auth/contracts";
import {
  authError,
  authJson,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError(
      "INVALID_REQUEST",
      "Dữ liệu đăng ký không hợp lệ.",
      400,
    );
  }

  const input = parseRegistrationInput(body);

  if (!input) {
    return authError(
      "INVALID_REGISTRATION",
      "Email hoặc mật khẩu chưa đáp ứng yêu cầu.",
      400,
    );
  }

  try {
    const result = await registerCustomer(input);

    if (!result.ok) {
      if (result.status === 409) {
        return authError(
          "EMAIL_ALREADY_REGISTERED",
          "Email này đã được đăng ký.",
          409,
        );
      }

      if (result.status === 400) {
        return authError(
          "INVALID_REGISTRATION",
          "Email hoặc mật khẩu chưa đáp ứng yêu cầu.",
          400,
        );
      }

      return backendFailureResponse(result);
    }

    return authJson(
      {
        registered: true,
        emailVerificationRequired: result.data.emailVerificationRequired,
      },
      201,
    );
  } catch (error) {
    return infrastructureErrorResponse(error, "register");
  }
}

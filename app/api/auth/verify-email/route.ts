import type { NextRequest } from "next/server";

import { verifyCustomerEmail } from "@/lib/auth/backend";
import { parseVerificationToken } from "@/lib/auth/contracts";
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
      "INVALID_VERIFICATION_TOKEN",
      "Liên kết xác minh không hợp lệ hoặc đã hết hạn.",
      400,
    );
  }

  const token = parseVerificationToken(body);

  if (!token) {
    return authError(
      "INVALID_VERIFICATION_TOKEN",
      "Liên kết xác minh không hợp lệ hoặc đã hết hạn.",
      400,
    );
  }

  try {
    const result = await verifyCustomerEmail(token);

    if (!result.ok) {
      if (result.status === 400) {
        return authError(
          "INVALID_VERIFICATION_TOKEN",
          "Liên kết xác minh không hợp lệ hoặc đã hết hạn.",
          400,
        );
      }

      return backendFailureResponse(result);
    }

    return authJson({ verified: true });
  } catch (error) {
    return infrastructureErrorResponse(error, "verify-email");
  }
}

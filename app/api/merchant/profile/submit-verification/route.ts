import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { submitMerchantVerification } from "@/lib/merchants/backend";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "submit-merchant-verification",
    submitMerchantVerification,
    (failure) =>
      failure.status === 404
        ? authError(
            "MERCHANT_APPLICATION_NOT_FOUND",
            "Không tìm thấy đơn đăng ký Merchant.",
            404,
          )
        : failure.status === 409
          ? authError(
              "INVALID_MERCHANT_STATUS",
              "Chỉ đơn bị từ chối mới có thể gửi duyệt lại.",
              409,
            )
          : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ merchant: result.data }),
    result,
  );
}

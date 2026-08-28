import type { NextRequest } from "next/server";

import { ApiClientError } from "@/lib/api/client";
import { authError, authJson } from "@/lib/auth/responses";
import { getPublicTracking } from "@/lib/shipments/backend";
import { isTrackingCode } from "@/lib/shipments/contracts";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const normalizedCode = code.trim().toUpperCase();

  if (!isTrackingCode(normalizedCode)) {
    return authError(
      "INVALID_TRACKING_CODE",
      "Mã vận đơn phải bắt đầu bằng PAVEX và đúng định dạng.",
      400,
    );
  }

  try {
    const result = await getPublicTracking(normalizedCode);

    if (!result.ok) {
      if (result.status === 404) {
        return authError(
          "TRACKING_NOT_FOUND",
          "Không tìm thấy vận đơn hoặc kiện hàng này.",
          404,
        );
      }

      if (result.status === 429) {
        return authError(
          "RATE_LIMITED",
          "Bạn đang tra cứu quá nhanh. Vui lòng thử lại sau.",
          429,
          result.retryAfter,
        );
      }

      return authError(
        "TRACKING_SERVICE_ERROR",
        "Dịch vụ tra cứu tạm thời chưa thể xử lý yêu cầu.",
        502,
      );
    }

    return authJson({ tracking: result.data });
  } catch (error) {
    if (error instanceof ApiClientError) {
      console.error(`[tracking] lookup failed: ${error.kind}`);
    } else {
      console.error("[tracking] lookup failed unexpectedly.");
    }

    return authError(
      "TRACKING_SERVICE_UNAVAILABLE",
      "Không thể kết nối dịch vụ tra cứu. Vui lòng thử lại sau.",
      503,
    );
  }
}

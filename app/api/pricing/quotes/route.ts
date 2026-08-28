import type { NextRequest } from "next/server";

import { ApiClientError } from "@/lib/api/client";
import { authError, authJson } from "@/lib/auth/responses";
import { createPricingQuote } from "@/lib/pricing/backend";
import { parsePricingQuoteInput } from "@/lib/pricing/contracts";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let input: ReturnType<typeof parsePricingQuoteInput>;

  try {
    input = parsePricingQuoteInput(await request.json());
  } catch {
    input = null;
  }

  if (!input) {
    return authError(
      "INVALID_QUOTE_INPUT",
      "Vui lòng kiểm tra lại địa chỉ, cân nặng và kích thước kiện hàng.",
      400,
    );
  }

  try {
    const result = await createPricingQuote(input);

    if (!result.ok) {
      if (result.status === 429) {
        return authError(
          "RATE_LIMITED",
          "Bạn đang tra cước quá nhanh. Vui lòng chờ một chút rồi thử lại.",
          429,
          result.retryAfter,
        );
      }

      if (result.status === 400) {
        return authError(
          "INVALID_QUOTE_INPUT",
          "Kiện hàng chưa đáp ứng điều kiện báo giá. Trọng lượng tính cước tối đa là 30 kg.",
          400,
        );
      }

      if (result.status === 422) {
        return authError(
          "LOCATION_NOT_COVERED",
          "Pavex chưa hỗ trợ một trong hai địa điểm bạn đã chọn.",
          422,
        );
      }

      return authError(
        "PRICING_SERVICE_ERROR",
        "Dịch vụ báo giá tạm thời chưa thể xử lý yêu cầu.",
        502,
      );
    }

    return authJson({ quote: result.data });
  } catch (error) {
    if (error instanceof ApiClientError) {
      console.error(`[pricing] create quote failed: ${error.kind}`);

      if (error.kind === "invalid-response") {
        return authError(
          "INVALID_UPSTREAM_RESPONSE",
          "Dịch vụ báo giá trả về dữ liệu không hợp lệ.",
          502,
        );
      }

      return authError(
        "PRICING_SERVICE_UNAVAILABLE",
        "Không thể kết nối dịch vụ báo giá. Vui lòng thử lại sau.",
        503,
      );
    }

    console.error("[pricing] create quote failed unexpectedly.");

    return authError(
      "INTERNAL_ERROR",
      "Đã xảy ra lỗi khi tính cước. Vui lòng thử lại sau.",
      500,
    );
  }
}

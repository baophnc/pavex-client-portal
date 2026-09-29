import type { NextRequest } from "next/server";

import { ApiClientError } from "@/lib/api/client";
import { authError, authJson } from "@/lib/auth/responses";
import { createPricingQuote } from "@/lib/pricing/backend";
import { parsePricingQuoteInput } from "@/lib/pricing/contracts";

export const runtime = "nodejs";

const pricingMessages: Record<string, string> = {
  invalid_parcel_count: "Mỗi báo giá cần từ 1 đến 20 kiện hàng.",
  invalid_weight:
    "Có kiện hàng vượt giới hạn cân nặng của bảng giá hiện tại. Vui lòng kiểm tra lại từng kiện.",
  invalid_dimensions:
    "Có kiện hàng vượt giới hạn kích thước của bảng giá hiện tại. Vui lòng kiểm tra lại chiều dài, rộng và cao.",
  shipment_too_large:
    "Tổng trọng lượng tính cước vượt giới hạn của bảng giá hiện tại. Hãy giảm số kiện hoặc khối lượng rồi thử lại.",
  invalid_cod_amount:
    "Số tiền thu hộ COD vượt giới hạn của bảng giá hiện tại.",
  invalid_declared_value:
    "Giá trị hàng hóa vượt giới hạn khai báo của bảng giá hiện tại.",
  location_required: "Vui lòng chọn đầy đủ tỉnh/thành và phường/xã gửi, nhận.",
  invalid_location:
    "Tỉnh/thành và phường/xã không khớp nhau. Vui lòng chọn lại địa điểm.",
  location_not_covered:
    "Pavex chưa hỗ trợ một trong hai địa điểm bạn đã chọn.",
  origin_not_covered:
    "Pavex chưa nhận hàng tại phường/xã gửi này. Hãy chọn địa chỉ gửi khác.",
  destination_not_covered:
    "Pavex chưa giao hàng đến phường/xã của người nhận.",
  parcel_required: "Vui lòng nhập ít nhất một kiện hàng.",
  active_rate_plan_not_found:
    "Hiện chưa có bảng giá đang áp dụng. Vui lòng thử lại sau.",
  active_rate_plan_ambiguous:
    "Bảng giá hiện tại đang được cập nhật. Vui lòng thử lại sau.",
  rate_rule_missing:
    "Bảng giá hiện tại chưa đủ cấu hình cho tuyến này. Vui lòng thử lại sau.",
  network_unavailable:
    "Dữ liệu vùng phục vụ tạm thời chưa sẵn sàng. Vui lòng thử lại sau.",
  network_authentication_failed:
    "Dịch vụ báo giá tạm thời chưa thể xác thực với mạng lưới vận hành.",
  network_authorization_failed:
    "Dịch vụ báo giá tạm thời chưa được phép đọc vùng phục vụ.",
  network_invalid_response:
    "Dữ liệu vùng phục vụ trả về không hợp lệ. Vui lòng thử lại sau.",
  pricing_calculation_overflow:
    "Không thể tính an toàn báo giá này. Vui lòng kiểm tra lại dữ liệu kiện hàng.",
};

function pricingFailureMessage(code: string | null, status: number) {
  if (code && pricingMessages[code]) {
    return pricingMessages[code];
  }

  if (status === 422) {
    return "Pavex chưa hỗ trợ một trong hai địa điểm bạn đã chọn.";
  }
  if (status === 400) {
    return "Dữ liệu báo giá chưa hợp lệ. Vui lòng kiểm tra lại địa chỉ, kiện hàng, COD và giá trị khai báo.";
  }
  if (status === 503) {
    return "Dịch vụ báo giá tạm thời chưa sẵn sàng. Vui lòng thử lại sau.";
  }

  return "Dịch vụ báo giá tạm thời chưa thể xử lý yêu cầu.";
}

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
      "Vui lòng kiểm tra lại địa chỉ và thông tin kiện hàng.",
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

      const responseStatus =
        result.status >= 400 && result.status < 600 ? result.status : 502;

      return authError(
        result.code?.toUpperCase() ?? "PRICING_SERVICE_ERROR",
        pricingFailureMessage(result.code, result.status),
        responseStatus,
        result.retryAfter,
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

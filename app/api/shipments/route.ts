import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { createShipment, getShipments } from "@/lib/shipments/backend";
import {
  type ShipmentStatus,
  parseCreateShipmentInput,
  shipmentStatuses,
} from "@/lib/shipments/contracts";

export const runtime = "nodejs";

/**
 * A 403 without a code: the sign-in has no merchant role, even after the session was refreshed.
 * Right after approval the role takes a few seconds to reach the account.
 */
function merchantRoleMissing() {
  return authError(
    "MERCHANT_ROLE_MISSING",
    "Tài khoản chưa có quyền cửa hàng. Nếu cửa hàng vừa được duyệt, vui lòng đợi vài giây rồi thử lại.",
    403,
  );
}

export async function GET(request: NextRequest) {
  const rawStatus = request.nextUrl.searchParams.get("status");
  const status = rawStatus && shipmentStatuses.includes(rawStatus as ShipmentStatus)
    ? (rawStatus as ShipmentStatus)
    : undefined;

  if (rawStatus && !status) {
    return authError("INVALID_STATUS", "Trạng thái vận đơn không hợp lệ.", 400);
  }

  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;
  const query = request.nextUrl.searchParams.get("q")?.trim() || undefined;
  if (query && query.length > 100) {
    return authError("INVALID_SEARCH", "Từ khóa tìm kiếm tối đa 100 ký tự.", 400);
  }

  const result = await authenticatedBackendRequest(
    request,
    "get-shipments",
    (accessToken) => getShipments(accessToken, { status, cursor, query, limit: 20 }),
    (failure) => failure.status === 403 ? merchantRoleMissing() : null,
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ page: result.data }),
    result,
  );
}

export async function POST(request: NextRequest) {
  const idempotencyKey = request.headers.get("idempotency-key")?.trim();

  if (!idempotencyKey || idempotencyKey.length > 100) {
    return authError(
      "IDEMPOTENCY_KEY_REQUIRED",
      "Không thể xác định yêu cầu tạo vận đơn. Vui lòng tải lại trang.",
      400,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidShipment();
  }

  const input = parseCreateShipmentInput(body);
  if (!input) return invalidShipment();

  const result = await authenticatedBackendRequest(
    request,
    "create-shipment",
    (accessToken) => createShipment(accessToken, idempotencyKey, input),
    (failure) => {
      if (failure.status === 403) return createForbidden(failure.upstreamCode);
      if (failure.status === 410) {
        return authError(
          "QUOTE_EXPIRED",
          "Báo giá đã hết hạn. Vui lòng tính cước lại trước khi tạo vận đơn.",
          410,
        );
      }
      if (failure.status === 409) {
        return createConflict(failure.upstreamCode, failure.upstreamMessage);
      }
      if (failure.status === 400) return createRejection(failure.upstreamCode);
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ shipment: result.data }, 201),
    result,
  );
}

/** Tells the merchant which part of their account blocks ordering and where to fix it. */
function createForbidden(code: string | undefined) {
  switch (code) {
    case "merchant_required":
      return authError(
        "MERCHANT_REQUIRED",
        "Tài khoản chưa có hồ sơ cửa hàng. Hãy đăng ký cửa hàng để tạo vận đơn.",
        403,
      );
    case "merchant_not_active":
      return authError(
        "MERCHANT_NOT_ACTIVE",
        "Cửa hàng chưa được duyệt nên chưa tạo được vận đơn.",
        403,
      );
    case "merchant_suspended":
      return authError(
        "MERCHANT_SUSPENDED",
        "Tài khoản Merchant đang bị tạm ngưng nên chưa tạo được vận đơn. Vui lòng liên hệ Pavex để được hỗ trợ.",
        403,
      );
    case "identity_not_eligible":
      return authError(
        "IDENTITY_NOT_ELIGIBLE",
        "Tài khoản đăng nhập chưa đủ điều kiện tạo vận đơn. Vui lòng liên hệ Pavex để được hỗ trợ.",
        403,
      );
    case "pickup_address_required":
      return authError(
        "PICKUP_ADDRESS_REQUIRED",
        "Bạn cần thiết lập điểm lấy hàng mặc định trước khi tạo vận đơn.",
        403,
      );
    default:
      return merchantRoleMissing();
  }
}

function createConflict(code: string | undefined, message: string | undefined) {
  if (code === "merchant_reference_duplicate") {
    // The backend names the live shipment already holding this reference.
    const trackingCode = message?.match(/\bPAVEX[0-9A-Z]+\b/)?.[0];
    return authJson({
      error: {
        code: "MERCHANT_REFERENCE_DUPLICATE",
        message: trackingCode
          ? `Mã đơn của shop đã dùng cho vận đơn ${trackingCode}. Mỗi mã chỉ dùng cho một vận đơn đang hoạt động; hãy đổi mã hoặc để trống.`
          : "Mã đơn của shop đã dùng cho một vận đơn khác đang hoạt động. Hãy đổi mã hoặc để trống.",
        ...(trackingCode ? { trackingCode } : {}),
      },
    }, 409);
  }
  return authError(
    "SHIPMENT_CONFLICT",
    "Báo giá đã được sử dụng hoặc yêu cầu tạo vận đơn bị trùng. Vui lòng tính cước lại.",
    409,
  );
}

/** Explains the create rejections a merchant can fix; anything else stays generic. */
function createRejection(code: string | undefined) {
  switch (code) {
    case "pickup_address_not_found":
      return authError(
        "PICKUP_ADDRESS_INVALID",
        "Điểm lấy hàng này không còn tồn tại hoặc không thuộc Merchant của bạn. Vui lòng chọn lại điểm lấy hàng.",
        400,
      );
    case "pickup_address_invalid":
      return authError(
        "PICKUP_ADDRESS_INVALID",
        "Điểm lấy hàng chưa dùng được làm người gửi (số điện thoại hoặc địa chỉ không hợp lệ). Vui lòng cập nhật điểm lấy hàng.",
        400,
      );
    case "quote_location_mismatch":
    case "quote_parcel_mismatch":
      return authError(
        "QUOTE_REFRESH_REQUIRED",
        "Địa chỉ hoặc số kiện đã thay đổi so với lúc tính cước. Vui lòng tính lại cước rồi tạo vận đơn.",
        400,
      );
    default:
      return invalidShipment();
  }
}

function invalidShipment() {
  return authError(
    "INVALID_SHIPMENT",
    "Vui lòng kiểm tra người gửi, người nhận, kiện hàng và báo giá.",
    400,
  );
}

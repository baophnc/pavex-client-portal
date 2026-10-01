import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getShipment, updateShipment } from "@/lib/shipments/backend";
import { isShipmentTrackingCode, parseUpdateShipmentInput } from "@/lib/shipments/contracts";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ shipmentId: string }> },
) {
  const { shipmentId } = await context.params;
  const trackingCode = shipmentId.trim().toUpperCase();
  if (!isShipmentTrackingCode(trackingCode)) return notFound();

  const result = await authenticatedBackendRequest(
    request,
    "get-shipment",
    (accessToken) => getShipment(accessToken, trackingCode),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError(
          "MERCHANT_ROLE_MISSING",
          "Tài khoản chưa có quyền cửa hàng nên chưa xem vận đơn được. Nếu cửa hàng vừa được duyệt, vui lòng đợi vài giây rồi tải lại.",
          403,
        );
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ shipment: result.data }),
    result,
  );
}

/** The shop edits its shipment before pickup; price and route do not change. */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ shipmentId: string }> },
) {
  const { shipmentId } = await context.params;
  const trackingCode = shipmentId.trim().toUpperCase();
  if (!isShipmentTrackingCode(trackingCode)) return notFound();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidUpdate();
  }
  const input = parseUpdateShipmentInput(body);
  if (!input) return invalidUpdate();

  const result = await authenticatedBackendRequest(
    request,
    "update-shipment",
    (accessToken) => updateShipment(accessToken, trackingCode, input),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError("MERCHANT_ROLE_MISSING", "Tài khoản chưa có quyền cửa hàng nên chưa sửa được vận đơn.", 403);
      }
      switch (failure.upstreamCode) {
        case "shipment_already_picked_up":
          return authError(
            "SHIPMENT_ALREADY_PICKED_UP",
            "Pavex đã nhận hàng nên bạn không tự sửa được nữa. Vui lòng gửi yêu cầu hỗ trợ để đổi thông tin người nhận.",
            409,
          );
        case "shipment_closed":
          return authError("SHIPMENT_CLOSED", "Vận đơn đã kết thúc hoặc đã huỷ nên không sửa được.", 409);
        case "shipment_changed":
          return authError("SHIPMENT_CHANGED", "Vận đơn vừa thay đổi. Vui lòng tải lại trang rồi sửa lại.", 409);
        case "merchant_reference_duplicate": {
          const other = failure.upstreamMessage?.match(/\bPAVEX[0-9A-Z]+\b/)?.[0];
          return authError(
            "MERCHANT_REFERENCE_DUPLICATE",
            other
              ? `Mã đơn của shop đã dùng cho vận đơn ${other}. Hãy đổi mã khác hoặc để trống.`
              : "Mã đơn của shop đã dùng cho một vận đơn khác đang hoạt động.",
            409,
          );
        }
        case "pickup_address_area_changed":
          return authError(
            "PICKUP_ADDRESS_AREA_CHANGED",
            "Điểm lấy hàng mới phải cùng phường với điểm cũ. Muốn đổi sang phường khác, hãy huỷ đơn và tạo lại.",
            400,
          );
        case "pickup_address_not_found":
        case "pickup_address_invalid":
          return authError(
            "PICKUP_ADDRESS_INVALID",
            "Điểm lấy hàng này không dùng được (đã xoá hoặc thiếu số điện thoại, địa chỉ). Vui lòng chọn điểm khác.",
            400,
          );
      }
      if (failure.status === 400) return invalidUpdate();
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ shipment: result.data }),
    result,
  );
}

function invalidUpdate() {
  return authError(
    "INVALID_SHIPMENT_UPDATE",
    "Vui lòng kiểm tra lại tên, số điện thoại và địa chỉ người nhận.",
    400,
  );
}

function notFound() {
  return authError("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn này.", 404);
}

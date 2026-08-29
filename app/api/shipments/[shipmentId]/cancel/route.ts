import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { cancelShipment } from "@/lib/shipments/backend";
import { isShipmentTrackingCode } from "@/lib/shipments/contracts";

export const runtime = "nodejs";

export async function POST(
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
    return invalidReason();
  }

  const reason = typeof body === "object" && body !== null && "reason" in body
    ? String(body.reason).trim()
    : "";
  if (!reason || reason.length > 500) return invalidReason();

  const result = await authenticatedBackendRequest(
    request,
    "cancel-shipment",
    (accessToken) => cancelShipment(accessToken, trackingCode, reason),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError("MERCHANT_REQUIRED", "Bạn không có quyền hủy vận đơn này.", 403);
      }
      if (failure.status === 409) {
        return authError(
          "CANNOT_CANCEL_SHIPMENT",
          "Chỉ có thể hủy vận đơn trước khi Pavex nhận hàng.",
          409,
        );
      }
      if (failure.status === 400) return invalidReason();
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ shipment: result.data }),
    result,
  );
}

function notFound() {
  return authError("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn này.", 404);
}

function invalidReason() {
  return authError(
    "INVALID_CANCELLATION_REASON",
    "Vui lòng nhập lý do hủy, tối đa 500 ký tự.",
    400,
  );
}

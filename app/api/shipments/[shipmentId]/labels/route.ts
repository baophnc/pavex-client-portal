import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getShipmentLabels } from "@/lib/shipments/backend";
import { isShipmentTrackingCode } from "@/lib/shipments/contracts";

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
    "get-shipment-labels",
    (accessToken) => getShipmentLabels(accessToken, trackingCode),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError(
          "MERCHANT_ROLE_MISSING",
          "Tài khoản chưa có quyền cửa hàng nên chưa in nhãn kiện được. Nếu cửa hàng vừa được duyệt, vui lòng đợi vài giây rồi tải lại.",
          403,
        );
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ labels: result.data }),
    result,
  );
}

function notFound() {
  return authError("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn này.", 404);
}

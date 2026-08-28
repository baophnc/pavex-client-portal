import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getShipmentLabels } from "@/lib/shipments/backend";
import { isShipmentId } from "@/lib/shipments/contracts";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ shipmentId: string }> },
) {
  const { shipmentId } = await context.params;
  if (!isShipmentId(shipmentId)) return notFound();

  const result = await authenticatedBackendRequest(
    request,
    "get-shipment-labels",
    (accessToken) => getShipmentLabels(accessToken, shipmentId),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError("MERCHANT_REQUIRED", "Bạn không có quyền xem nhãn của vận đơn này.", 403);
      }
      if (failure.status === 503) {
        return authError("LABEL_QR_UNAVAILABLE", "Hệ thống ký QR nhãn kiện chưa được cấu hình. Vui lòng thử lại sau.", 503);
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ labels: result.data }), result);
}

function notFound() {
  return authError("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn này.", 404);
}

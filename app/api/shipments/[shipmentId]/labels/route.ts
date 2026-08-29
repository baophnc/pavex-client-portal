import type { NextRequest } from "next/server";

import { authError } from "@/lib/auth/responses";
import { isShipmentTrackingCode } from "@/lib/shipments/contracts";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ shipmentId: string }> },
) {
  const { shipmentId } = await context.params;
  if (!isShipmentTrackingCode(shipmentId)) {
    return authError("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn này.", 404);
  }

  return authError(
    "SHIPMENT_LABELS_NOT_AVAILABLE",
    "Backend Shipment hiện chưa có API phát hành nhãn kiện. Chức năng này sẽ được nối ở patch tiếp theo.",
    501,
  );
}

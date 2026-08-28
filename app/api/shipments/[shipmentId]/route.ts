import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getShipment, updateShipment } from "@/lib/shipments/backend";
import {
  isShipmentId,
  parseUpdateShipmentInput,
} from "@/lib/shipments/contracts";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ shipmentId: string }> },
) {
  const { shipmentId } = await context.params;
  if (!isShipmentId(shipmentId)) return notFound();

  const result = await authenticatedBackendRequest(
    request,
    "get-shipment",
    (accessToken) => getShipment(accessToken, shipmentId),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError(
          "MERCHANT_REQUIRED",
          "Tài khoản Merchant cần được duyệt trước khi xem vận đơn.",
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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ shipmentId: string }> },
) {
  const { shipmentId } = await context.params;
  if (!isShipmentId(shipmentId)) return notFound();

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
    (accessToken) => updateShipment(accessToken, shipmentId, input),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError(
          "SHIPMENT_UPDATE_FORBIDDEN",
          "Bạn không có quyền chỉnh sửa vận đơn này.",
          403,
        );
      }
      if (failure.status === 409) {
        return authError(
          "SHIPMENT_UPDATE_CONFLICT",
          "Vận đơn đã thay đổi hoặc không còn ở trạng thái cho phép chỉnh sửa. Vui lòng tải lại dữ liệu.",
          409,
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

function notFound() {
  return authError("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn này.", 404);
}

function invalidUpdate() {
  return authError(
    "INVALID_SHIPMENT_UPDATE",
    "Mã tham chiếu tối đa 100 ký tự và ghi chú tối đa 1.000 ký tự.",
    400,
  );
}

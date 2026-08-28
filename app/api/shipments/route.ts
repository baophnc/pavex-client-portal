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

function merchantRequired() {
  return authError(
    "MERCHANT_REQUIRED",
    "Tài khoản Merchant cần được duyệt trước khi quản lý vận đơn.",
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
  const result = await authenticatedBackendRequest(
    request,
    "get-shipments",
    (accessToken) => getShipments(accessToken, { status, cursor, limit: 20 }),
    (failure) => failure.status === 403 ? merchantRequired() : null,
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
      if (failure.status === 403) return merchantRequired();
      if (failure.status === 410) {
        return authError(
          "QUOTE_EXPIRED",
          "Báo giá đã hết hạn. Vui lòng tính cước lại trước khi tạo vận đơn.",
          410,
        );
      }
      if (failure.status === 409) {
        return authError(
          "SHIPMENT_CONFLICT",
          "Báo giá đã được sử dụng hoặc yêu cầu tạo vận đơn bị trùng.",
          409,
        );
      }
      if (failure.status === 400) return invalidShipment();
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(
    authJson({ shipment: result.data }, 201),
    result,
  );
}

function invalidShipment() {
  return authError(
    "INVALID_SHIPMENT",
    "Vui lòng kiểm tra người gửi, người nhận, kiện hàng và báo giá.",
    400,
  );
}

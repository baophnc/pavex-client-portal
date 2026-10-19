import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { bulkRowErrorMessage, parseBulkCreateInput } from "@/lib/shipments/bulk";
import { createShipmentsBulk } from "@/lib/shipments/backend";

export const runtime = "nodejs";

/** A slice of a spreadsheet upload: the Shipment API books each row and says per row what happened. */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidSlice();
  }
  const input = parseBulkCreateInput(body);
  if (!input) return invalidSlice();

  const result = await authenticatedBackendRequest(
    request,
    "create-shipments-bulk",
    (accessToken) => createShipmentsBulk(accessToken, input),
    (failure) => {
      if (failure.status === 403) {
        return authError(
          "MERCHANT_CANNOT_ORDER",
          "Tài khoản chưa tạo được vận đơn: cửa hàng chưa được duyệt, đang tạm ngưng hoặc vừa được duyệt (đợi vài giây rồi thử lại).",
          403,
        );
      }
      if (failure.status === 400) return invalidSlice();
      return null;
    },
  );

  if (!result.ok) return result.response;
  const results = result.data.map((row) =>
    row.status === "FAILED" ? { ...row, message: bulkRowErrorMessage(row.code, row.message) } : row);
  return finalizeAuthenticatedResponse(authJson({ results }), result);
}

function invalidSlice() {
  return authError(
    "INVALID_BULK_ORDERS",
    "Dữ liệu đơn hàng không hợp lệ. Hãy kiểm tra file theo mẫu rồi tải lên lại.",
    400,
  );
}

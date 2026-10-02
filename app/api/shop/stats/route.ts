import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getShopStats } from "@/lib/shipments/backend";

export const runtime = "nodejs";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get("from") ?? "";
  const to = request.nextUrl.searchParams.get("to") ?? "";
  if (!ISO_DATE.test(from) || !ISO_DATE.test(to)) {
    return authError("INVALID_RANGE", "Khoảng ngày không hợp lệ.", 400);
  }

  const result = await authenticatedBackendRequest(
    request,
    "get-shop-stats",
    (accessToken) => getShopStats(accessToken, { from, to }),
    (failure) => failure.status === 403
      ? authError("SHOP_REQUIRED", "Chỉ shop đã được duyệt mới xem được số liệu bán hàng.", 403)
      : failure.status === 400
        ? authError("INVALID_RANGE", "Chọn khoảng tối đa 92 ngày.", 400)
        : null,
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ stats: result.data }), result);
}

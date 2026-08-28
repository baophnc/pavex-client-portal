import type { NextRequest } from "next/server";

import { authError, authJson, infrastructureErrorResponse } from "@/lib/auth/responses";
import { searchPublicHubs } from "@/lib/network/backend";
import { publicHubTypes, type PublicHubType } from "@/lib/network/contracts";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get("query")?.trim() || undefined;
  const provinceCode = params.get("provinceCode")?.trim() || undefined;
  const typeValue = params.get("type")?.trim() || undefined;
  const offset = Number(params.get("offset") ?? 0);
  const limit = Number(params.get("limit") ?? 24);

  if (
    (query && query.length > 200) ||
    (provinceCode && provinceCode.length > 20) ||
    (typeValue && !publicHubTypes.includes(typeValue as PublicHubType)) ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    return authError(
      "INVALID_HUB_SEARCH",
      "Bộ lọc tìm hub không hợp lệ.",
      400,
    );
  }

  try {
    const result = await searchPublicHubs({
      query,
      provinceCode,
      type: typeValue as PublicHubType | undefined,
      offset,
      limit,
    });

    if (!result.ok) {
      return authError(
        result.status === 429 ? "RATE_LIMITED" : "HUB_DIRECTORY_ERROR",
        result.status === 429
          ? "Bạn đang tìm kiếm quá nhanh. Vui lòng thử lại sau."
          : "Chưa thể tải danh sách hub. Vui lòng thử lại.",
        result.status === 429 ? 429 : 502,
        result.retryAfter,
      );
    }

    return authJson({ page: result.data });
  } catch (error) {
    return infrastructureErrorResponse(error, "search-public-hubs");
  }
}

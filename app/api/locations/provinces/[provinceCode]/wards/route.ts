import { getWardsByProvince } from "@/lib/addresses/backend";
import { authError, authJson, infrastructureErrorResponse } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/locations/provinces/[provinceCode]/wards">,
) {
  const { provinceCode } = await context.params;

  if (!provinceCode || provinceCode.length > 20) {
    return authError("PROVINCE_NOT_FOUND", "Không tìm thấy tỉnh/thành này.", 404);
  }

  try {
    const result = await getWardsByProvince(provinceCode);

    if (!result.ok) {
      return result.status === 404
        ? authError("PROVINCE_NOT_FOUND", "Không tìm thấy tỉnh/thành này.", 404)
        : authError(
            "LOCATION_SERVICE_ERROR",
            "Chưa thể tải danh sách phường/xã. Vui lòng thử lại.",
            502,
          );
    }

    return authJson({ wards: result.data });
  } catch (error) {
    return infrastructureErrorResponse(error, "get-wards");
  }
}

import { getProvinces } from "@/lib/addresses/backend";
import { authError, authJson, infrastructureErrorResponse } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await getProvinces();

    if (!result.ok) {
      return authError(
        "LOCATION_SERVICE_ERROR",
        "Chưa thể tải danh sách tỉnh/thành. Vui lòng thử lại.",
        502,
      );
    }

    return authJson({ provinces: result.data });
  } catch (error) {
    return infrastructureErrorResponse(error, "get-provinces");
  }
}

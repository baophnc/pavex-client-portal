import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authEmpty, authError } from "@/lib/auth/responses";
import { setDefaultMerchantPickupAddress } from "@/lib/merchants/backend";
import { isMerchantPickupAddressId } from "@/lib/merchants/contracts";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/merchant/pickup-addresses/[addressId]/default">,
) {
  const { addressId } = await context.params;

  if (!isMerchantPickupAddressId(addressId)) {
    return authError(
      "PICKUP_ADDRESS_NOT_FOUND",
      "Không tìm thấy điểm lấy hàng này.",
      404,
    );
  }

  const result = await authenticatedBackendRequest(
    request,
    "set-default-merchant-pickup-address",
    (accessToken) => setDefaultMerchantPickupAddress(accessToken, addressId),
    (failure) => {
      if (failure.status === 403) {
        return authError(
          "MERCHANT_REQUIRED",
          "Chỉ Merchant đang hoạt động mới có thể quản lý điểm lấy hàng.",
          403,
        );
      }
      if (failure.status === 404) {
        return authError(
          "PICKUP_ADDRESS_NOT_FOUND",
          "Không tìm thấy điểm lấy hàng này.",
          404,
        );
      }
      return null;
    },
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(authEmpty(), result);
}

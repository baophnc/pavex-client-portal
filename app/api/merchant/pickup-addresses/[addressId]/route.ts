import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authEmpty, authError, authJson } from "@/lib/auth/responses";
import {
  deleteMerchantPickupAddress,
  updateMerchantPickupAddress,
} from "@/lib/merchants/backend";
import {
  isMerchantPickupAddressId,
  parseMerchantPickupAddressInput,
} from "@/lib/merchants/contracts";

export const runtime = "nodejs";

function notFound() {
  return authError(
    "PICKUP_ADDRESS_NOT_FOUND",
    "Không tìm thấy điểm lấy hàng này.",
    404,
  );
}

function merchantRequired() {
  return authError(
    "MERCHANT_REQUIRED",
    "Chỉ Merchant đang hoạt động mới có thể quản lý điểm lấy hàng.",
    403,
  );
}

function mapFailure(status: number) {
  if (status === 403) return merchantRequired();
  if (status === 404) return notFound();
  if (status === 400) {
    return authError(
      "INVALID_LOCATION",
      "Phường/xã không thuộc tỉnh/thành đã chọn.",
      400,
    );
  }
  return null;
}

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/merchant/pickup-addresses/[addressId]">,
) {
  const { addressId } = await context.params;

  if (!isMerchantPickupAddressId(addressId)) {
    return notFound();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError(
      "INVALID_PICKUP_ADDRESS",
      "Vui lòng kiểm tra lại đầy đủ thông tin điểm lấy hàng.",
      400,
    );
  }

  const input = parseMerchantPickupAddressInput(body);

  if (!input) {
    return authError(
      "INVALID_PICKUP_ADDRESS",
      "Vui lòng kiểm tra lại đầy đủ thông tin điểm lấy hàng.",
      400,
    );
  }

  const result = await authenticatedBackendRequest(
    request,
    "update-merchant-pickup-address",
    (accessToken) => updateMerchantPickupAddress(accessToken, addressId, input),
    (failure) => mapFailure(failure.status),
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(
    authJson({ pickupAddress: result.data }),
    result,
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext<"/api/merchant/pickup-addresses/[addressId]">,
) {
  const { addressId } = await context.params;

  if (!isMerchantPickupAddressId(addressId)) {
    return notFound();
  }

  const result = await authenticatedBackendRequest(
    request,
    "delete-merchant-pickup-address",
    (accessToken) => deleteMerchantPickupAddress(accessToken, addressId),
    (failure) => mapFailure(failure.status),
  );

  if (!result.ok) return result.response;

  return finalizeAuthenticatedResponse(authEmpty(), result);
}

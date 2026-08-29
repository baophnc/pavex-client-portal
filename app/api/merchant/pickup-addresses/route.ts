import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import {
  createMerchantPickupAddress,
  getMerchantPickupAddresses,
} from "@/lib/merchants/backend";
import { parseMerchantPickupAddressInput } from "@/lib/merchants/contracts";

export const runtime = "nodejs";

function invalidPickupAddress() {
  return authError(
    "INVALID_PICKUP_ADDRESS",
    "Vui lòng kiểm tra lại đầy đủ thông tin điểm lấy hàng.",
    400,
  );
}

function merchantRequired() {
  return authError(
    "MERCHANT_REQUIRED",
    "Chỉ Merchant đang hoạt động mới có thể quản lý điểm lấy hàng.",
    403,
  );
}

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-merchant-pickup-addresses",
    getMerchantPickupAddresses,
    (failure) => failure.status === 403 ? merchantRequired() : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ pickupAddresses: result.data }),
    result,
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidPickupAddress();
  }

  const input = parseMerchantPickupAddressInput(body);

  if (!input) {
    return invalidPickupAddress();
  }

  const result = await authenticatedBackendRequest(
    request,
    "create-merchant-pickup-address",
    (accessToken) => createMerchantPickupAddress(accessToken, input),
    (failure) => {
      if (failure.status === 403) return merchantRequired();
      if (failure.status === 400) {
        return authError(
          "INVALID_LOCATION",
          "Phường/xã không thuộc tỉnh/thành đã chọn.",
          400,
        );
      }
      return null;
    },
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ pickupAddress: result.data }, 201),
    result,
  );
}

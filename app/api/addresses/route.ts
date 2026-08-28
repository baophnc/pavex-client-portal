import type { NextRequest } from "next/server";

import {
  createUserAddress,
  getUserAddresses,
} from "@/lib/addresses/backend";
import { parseCreateAddressInput } from "@/lib/addresses/contracts";
import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-addresses",
    getUserAddresses,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ addresses: result.data }),
    result,
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidAddressResponse();
  }

  const input = parseCreateAddressInput(body);

  if (!input) {
    return invalidAddressResponse();
  }

  const result = await authenticatedBackendRequest(
    request,
    "create-address",
    (accessToken) => createUserAddress(accessToken, input),
    (failure) =>
      failure.status === 400
        ? authError(
            "INVALID_LOCATION",
            "Phường/xã không thuộc tỉnh/thành đã chọn.",
            400,
          )
        : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ address: result.data }, 201),
    result,
  );
}

function invalidAddressResponse() {
  return authError(
    "INVALID_ADDRESS",
    "Vui lòng kiểm tra lại đầy đủ thông tin địa chỉ.",
    400,
  );
}

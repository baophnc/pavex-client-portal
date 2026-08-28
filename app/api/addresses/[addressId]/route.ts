import type { NextRequest } from "next/server";

import {
  deleteUserAddress,
  getUserAddress,
  updateUserAddress,
} from "@/lib/addresses/backend";
import {
  isAddressId,
  parseUpdateAddressInput,
} from "@/lib/addresses/contracts";
import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authEmpty, authError, authJson } from "@/lib/auth/responses";

export const runtime = "nodejs";

function addressNotFoundResponse() {
  return authError("ADDRESS_NOT_FOUND", "Không tìm thấy địa chỉ này.", 404);
}

function mapAddressFailure(status: number) {
  if (status === 404) {
    return addressNotFoundResponse();
  }

  if (status === 400) {
    return authError(
      "INVALID_LOCATION",
      "Phường/xã không thuộc tỉnh/thành đã chọn.",
      400,
    );
  }

  return null;
}

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/addresses/[addressId]">,
) {
  const { addressId } = await context.params;

  if (!isAddressId(addressId)) {
    return addressNotFoundResponse();
  }

  const result = await authenticatedBackendRequest(
    request,
    "get-address",
    (accessToken) => getUserAddress(accessToken, addressId),
    (failure) =>
      failure.status === 404 ? addressNotFoundResponse() : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ address: result.data }),
    result,
  );
}

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/addresses/[addressId]">,
) {
  const { addressId } = await context.params;

  if (!isAddressId(addressId)) {
    return addressNotFoundResponse();
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError(
      "INVALID_ADDRESS",
      "Vui lòng kiểm tra lại đầy đủ thông tin địa chỉ.",
      400,
    );
  }

  const input = parseUpdateAddressInput(body);

  if (!input) {
    return authError(
      "INVALID_ADDRESS",
      "Vui lòng kiểm tra lại đầy đủ thông tin địa chỉ.",
      400,
    );
  }

  const result = await authenticatedBackendRequest(
    request,
    "update-address",
    (accessToken) => updateUserAddress(accessToken, addressId, input),
    (failure) => mapAddressFailure(failure.status),
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ address: result.data }),
    result,
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext<"/api/addresses/[addressId]">,
) {
  const { addressId } = await context.params;

  if (!isAddressId(addressId)) {
    return addressNotFoundResponse();
  }

  const result = await authenticatedBackendRequest(
    request,
    "delete-address",
    (accessToken) => deleteUserAddress(accessToken, addressId),
    (failure) =>
      failure.status === 404 ? addressNotFoundResponse() : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(authEmpty(), result);
}

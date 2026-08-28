import type { NextRequest } from "next/server";

import { setDefaultUserAddress } from "@/lib/addresses/backend";
import { isAddressId } from "@/lib/addresses/contracts";
import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authEmpty, authError } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/addresses/[addressId]/default">,
) {
  const { addressId } = await context.params;

  if (!isAddressId(addressId)) {
    return authError("ADDRESS_NOT_FOUND", "Không tìm thấy địa chỉ này.", 404);
  }

  const result = await authenticatedBackendRequest(
    request,
    "set-default-address",
    (accessToken) => setDefaultUserAddress(accessToken, addressId),
    (failure) =>
      failure.status === 404
        ? authError("ADDRESS_NOT_FOUND", "Không tìm thấy địa chỉ này.", 404)
        : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(authEmpty(), result);
}

import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authJson } from "@/lib/auth/responses";
import { getMerchantPickupAddresses } from "@/lib/merchants/backend";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-merchant-pickup-addresses",
    getMerchantPickupAddresses,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ pickupAddresses: result.data }),
    result,
  );
}

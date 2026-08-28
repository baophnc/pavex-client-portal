import type { NextRequest } from "next/server";

import {
  createMerchantProfile,
  getMerchantProfile,
  updateMerchantProfile,
} from "@/lib/merchants/backend";
import { parseMerchantProfileInput } from "@/lib/merchants/contracts";
import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "get-merchant-profile",
    getMerchantProfile,
    (failure) =>
      failure.status === 404 ? authJson({ merchant: null }) : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ merchant: result.data }),
    result,
  );
}

async function readInput(request: NextRequest) {
  try {
    return parseMerchantProfileInput(await request.json());
  } catch {
    return null;
  }
}

function invalidProfileResponse() {
  return authError(
    "INVALID_MERCHANT_PROFILE",
    "Vui lòng kiểm tra lại thông tin đăng ký đối tác.",
    400,
  );
}

export async function POST(request: NextRequest) {
  const input = await readInput(request);

  if (!input) {
    return invalidProfileResponse();
  }

  const result = await authenticatedBackendRequest(
    request,
    "create-merchant-profile",
    (accessToken) => createMerchantProfile(accessToken, input),
    (failure) =>
      failure.status === 409
        ? authError(
            "MERCHANT_APPLICATION_CONFLICT",
            "Bạn cần hoàn tất hồ sơ cá nhân, hoặc đơn đăng ký đã tồn tại.",
            409,
          )
        : failure.status === 400
          ? invalidProfileResponse()
          : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ merchant: result.data }, 201),
    result,
  );
}

export async function PUT(request: NextRequest) {
  const input = await readInput(request);

  if (!input) {
    return invalidProfileResponse();
  }

  const result = await authenticatedBackendRequest(
    request,
    "update-merchant-profile",
    (accessToken) => updateMerchantProfile(accessToken, input),
    (failure) =>
      failure.status === 404
        ? authError(
            "MERCHANT_APPLICATION_NOT_FOUND",
            "Không tìm thấy đơn đăng ký Merchant.",
            404,
          )
        : failure.status === 400
          ? invalidProfileResponse()
          : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ merchant: result.data }),
    result,
  );
}

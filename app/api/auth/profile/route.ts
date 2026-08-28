import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { updateCustomerProfile } from "@/lib/auth/backend";
import { parseCustomerProfileInput } from "@/lib/auth/contracts";
import { authError, authJson } from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError(
      "INVALID_PROFILE",
      "Thông tin hồ sơ không hợp lệ.",
      400,
    );
  }

  const input = parseCustomerProfileInput(body);

  if (!input) {
    return authError(
      "INVALID_PROFILE",
      "Vui lòng nhập đầy đủ thông tin hồ sơ hợp lệ.",
      400,
    );
  }

  const result = await authenticatedBackendRequest(
    request,
    "update-profile",
    (accessToken) => updateCustomerProfile(accessToken, input),
    (failure) =>
      failure.status === 400
        ? authError(
            "INVALID_PROFILE",
            "Thông tin hồ sơ không hợp lệ hoặc làm mất dữ liệu bắt buộc của hồ sơ đã hoàn thiện.",
            400,
          )
        : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(
    authJson({ updated: true }),
    result,
  );
}

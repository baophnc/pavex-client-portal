import "server-only";

import { NextResponse } from "next/server";

import { ApiClientError } from "@/lib/api/client";

import type { BackendFailure } from "./backend";

const NO_STORE_HEADERS = {
  "cache-control": "no-store, max-age=0",
};

export function authJson<T>(body: T, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

export function authEmpty(status = 204) {
  return new NextResponse(null, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

export function authError(
  code: string,
  message: string,
  status: number,
  retryAfter?: string | null,
) {
  const response = authJson({ error: { code, message } }, status);

  if (retryAfter) {
    response.headers.set("retry-after", retryAfter);
  }

  return response;
}

export function backendFailureResponse(
  failure: BackendFailure,
  unauthorizedMessage = "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
) {
  if (failure.status === 401) {
    return authError("UNAUTHENTICATED", unauthorizedMessage, 401);
  }

  if (failure.status === 403) {
    return authError(
      "FORBIDDEN",
      "Tài khoản của bạn không có quyền thực hiện thao tác này.",
      403,
    );
  }

  if (failure.status === 429) {
    return authError(
      "RATE_LIMITED",
      "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
      429,
      failure.retryAfter,
    );
  }

  if (failure.status >= 400 && failure.status < 500) {
    const code =
      failure.status === 404
        ? "NOT_FOUND"
        : failure.status === 409
          ? "CONFLICT"
          : "REQUEST_REJECTED";

    return authError(
      code,
      "Yêu cầu không thể được xử lý ở trạng thái hiện tại.",
      failure.status,
    );
  }

  return authError(
    "UPSTREAM_ERROR",
    "Dịch vụ tài khoản tạm thời chưa thể xử lý yêu cầu.",
    502,
  );
}

export function infrastructureErrorResponse(
  error: unknown,
  operation: string,
) {
  if (error instanceof ApiClientError) {
    console.error(`[auth-session] ${operation} failed: ${error.kind}`);

    if (error.kind === "invalid-response") {
      return authError(
        "INVALID_UPSTREAM_RESPONSE",
        "Dịch vụ tài khoản trả về dữ liệu không hợp lệ.",
        502,
      );
    }

    return authError(
      "AUTH_SERVICE_UNAVAILABLE",
      "Không thể kết nối dịch vụ tài khoản. Vui lòng thử lại sau.",
      503,
    );
  }

  console.error(`[auth-session] ${operation} failed unexpectedly.`);

  return authError(
    "INTERNAL_ERROR",
    "Đã xảy ra lỗi khi xử lý phiên đăng nhập.",
    500,
  );
}

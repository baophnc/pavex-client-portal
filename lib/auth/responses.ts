import { ApiClientError } from "@/lib/api/client";
import { NextResponse } from "next/server";
import type { BackendResult } from "./backend";

const headers = { "cache-control": "no-store, max-age=0" };
export function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status, headers });
}
export function empty(status = 204) {
  return new NextResponse(null, { status, headers });
}
export function error(
  code: string,
  message: string,
  status: number,
  retryAfter?: string | null,
) {
  const response = json({ error: { code, message } }, status);
  if (retryAfter) response.headers.set("retry-after", retryAfter);
  return response;
}
export function backendError(
  failure: Extract<BackendResult<unknown>, { ok: false }>,
) {
  if (failure.status === 401)
    return error(
      "UNAUTHENTICATED",
      "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
      401,
    );
  if (failure.status === 403)
    return error(
      "FORBIDDEN",
      "Bạn không có quyền thực hiện thao tác này.",
      403,
    );
  if (failure.status === 429)
    return error(
      "RATE_LIMITED",
      "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
      429,
      failure.retryAfter,
    );
  if (failure.status >= 500)
    return error("BACKEND_UNAVAILABLE", "Hệ thống đang tạm gián đoạn.", 503);
  return error(
    "REQUEST_REJECTED",
    "Yêu cầu không được hệ thống chấp nhận.",
    failure.status,
  );
}
export function infrastructureError(cause: unknown, operation: string) {
  console.error(
    `[api:${operation}]`,
    cause instanceof ApiClientError ? cause.kind : "unexpected",
  );
  return error(
    "SERVICE_UNAVAILABLE",
    "Không thể kết nối hệ thống. Vui lòng thử lại.",
    503,
  );
}

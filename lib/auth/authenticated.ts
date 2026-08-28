import type { NextRequest, NextResponse } from "next/server";
import { refresh, type BackendResult } from "./backend";
import type { AuthTokens } from "./contracts";
import { backendError, error, infrastructureError } from "./responses";
import { clearTokens, readTokens, setTokens } from "./session";

export type AuthenticatedResult<T> =
  | { ok: true; data: T; rotated: AuthTokens | null }
  | { ok: false; response: NextResponse };
export async function authenticated<T>(
  request: NextRequest,
  operation: string,
  call: (token: string) => Promise<BackendResult<T>>,
): Promise<AuthenticatedResult<T>> {
  const session = readTokens(request);
  let token = session.accessToken;
  let rotated: AuthTokens | null = null;
  if (!token && !session.refreshToken) {
    const response = error(
      "UNAUTHENTICATED",
      "Bạn cần đăng nhập để tiếp tục.",
      401,
    );
    clearTokens(response);
    return { ok: false, response };
  }
  try {
    if (!token && session.refreshToken) {
      const result = await refresh(session.refreshToken);
      if (!result.ok) {
        const response = backendError(result);
        clearTokens(response);
        return { ok: false, response };
      }
      rotated = result.data;
      token = result.data.accessToken;
    }
    let result = await call(token!);
    if (
      !result.ok &&
      result.status === 401 &&
      session.refreshToken &&
      !rotated
    ) {
      const next = await refresh(session.refreshToken);
      if (!next.ok) {
        const response = backendError(next);
        clearTokens(response);
        return { ok: false, response };
      }
      rotated = next.data;
      result = await call(next.data.accessToken);
    }
    if (!result.ok) {
      const response = backendError(result);
      if (result.status === 401) clearTokens(response);
      else if (rotated) setTokens(response, rotated);
      return { ok: false, response };
    }
    return { ok: true, data: result.data, rotated };
  } catch (cause) {
    return { ok: false, response: infrastructureError(cause, operation) };
  }
}
export function finalize<T>(
  response: NextResponse,
  result: Extract<AuthenticatedResult<T>, { ok: true }>,
) {
  if (result.rotated) setTokens(response, result.rotated);
  return response;
}

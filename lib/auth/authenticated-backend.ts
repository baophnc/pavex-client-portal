import "server-only";

import type { NextRequest, NextResponse } from "next/server";

import { type BackendFailure, type BackendResult } from "@/lib/auth/backend";
import type { AuthTokens } from "@/lib/auth/contracts";
import { refreshSessionTokens } from "@/lib/auth/refresh-coordinator";
import {
  authError,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";
import {
  clearSessionCookies,
  readSessionTokens,
  setSessionCookies,
} from "@/lib/auth/session";

export type AuthenticatedBackendSuccess<T> = {
  ok: true;
  data: T;
  rotatedTokens: AuthTokens | null;
};

type AuthenticatedBackendFailure = {
  ok: false;
  response: NextResponse;
};

export type AuthenticatedBackendResult<T> =
  | AuthenticatedBackendSuccess<T>
  | AuthenticatedBackendFailure;

function unauthenticatedResponse() {
  const response = authError(
    "UNAUTHENTICATED",
    "Bạn cần đăng nhập để tiếp tục.",
    401,
  );
  clearSessionCookies(response);
  return response;
}

function applyRotatedSession(
  response: NextResponse,
  rotatedTokens: AuthTokens | null,
) {
  if (rotatedTokens) {
    setSessionCookies(response, rotatedTokens);
  }

  return response;
}

function failedBackendResponse(
  failure: Extract<BackendResult<unknown>, { ok: false }>,
  rotatedTokens: AuthTokens | null,
) {
  const response = backendFailureResponse(failure);

  if (failure.status === 401) {
    clearSessionCookies(response);
    return response;
  }

  return applyRotatedSession(response, rotatedTokens);
}

export async function authenticatedBackendRequest<T>(
  request: NextRequest,
  operation: string,
  call: (accessToken: string) => Promise<BackendResult<T>>,
  mapFailure?: (failure: BackendFailure) => NextResponse | null,
): Promise<AuthenticatedBackendResult<T>> {
  const session = readSessionTokens(request);
  let rotatedTokens: AuthTokens | null = null;

  if (!session.accessToken && !session.refreshToken) {
    return { ok: false, response: unauthenticatedResponse() };
  }

  try {
    let accessToken = session.accessToken;
    const refreshToken = session.refreshToken;

    if (!accessToken) {
      if (!refreshToken) {
        return { ok: false, response: unauthenticatedResponse() };
      }

      const refreshResult = await refreshSessionTokens(refreshToken);

      if (!refreshResult.ok) {
        return {
          ok: false,
          response: failedBackendResponse(refreshResult, null),
        };
      }

      rotatedTokens = refreshResult.data;
      accessToken = refreshResult.data.accessToken;
    }

    let result = await call(accessToken);

    // 403: the token may predate a role granted since (it lives 15 minutes), e.g. a shop that was
    // just approved. A refreshed token carries the current permissions, so try once more.
    if (
      !result.ok &&
      (result.status === 401 || result.status === 403) &&
      refreshToken &&
      !rotatedTokens
    ) {
      const refreshResult = await refreshSessionTokens(refreshToken);

      if (refreshResult.ok) {
        rotatedTokens = refreshResult.data;
        result = await call(refreshResult.data.accessToken);
      } else if (result.status === 401) {
        return {
          ok: false,
          response: failedBackendResponse(refreshResult, null),
        };
      }
      // A 403 whose refresh failed stays the original 403.
    }

    if (!result.ok) {
      const mappedResponse = mapFailure?.(result);

      if (mappedResponse) {
        return {
          ok: false,
          response: applyRotatedSession(mappedResponse, rotatedTokens),
        };
      }

      return {
        ok: false,
        response: failedBackendResponse(result, rotatedTokens),
      };
    }

    return { ok: true, data: result.data, rotatedTokens };
  } catch (error) {
    return {
      ok: false,
      response: applyRotatedSession(
        infrastructureErrorResponse(error, operation),
        rotatedTokens,
      ),
    };
  }
}

export function finalizeAuthenticatedResponse<T>(
  response: NextResponse,
  result: AuthenticatedBackendSuccess<T>,
) {
  return applyRotatedSession(response, result.rotatedTokens);
}

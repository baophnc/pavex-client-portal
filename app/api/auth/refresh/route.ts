import type { NextRequest } from "next/server";

import { refreshAuthTokens } from "@/lib/auth/backend";
import {
  authError,
  authJson,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";
import {
  clearSessionCookies,
  readSessionTokens,
  setSessionCookies,
} from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const { refreshToken } = readSessionTokens(request);

  if (!refreshToken) {
    const response = authError(
      "UNAUTHENTICATED",
      "Không tìm thấy phiên đăng nhập để làm mới.",
      401,
    );
    clearSessionCookies(response);
    return response;
  }

  try {
    const result = await refreshAuthTokens(refreshToken);

    if (!result.ok) {
      const response = backendFailureResponse(result);

      if (result.status === 401) {
        clearSessionCookies(response);
      }

      return response;
    }

    const response = authJson({ authenticated: true });
    setSessionCookies(response, result.data);

    return response;
  } catch (error) {
    return infrastructureErrorResponse(error, "refresh");
  }
}

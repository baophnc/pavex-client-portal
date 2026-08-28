import { refresh } from "@/lib/auth/backend";
import {
  backendError,
  error,
  infrastructureError,
  json,
} from "@/lib/auth/responses";
import { clearTokens, readTokens, setTokens } from "@/lib/auth/session";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const token = readTokens(request).refreshToken;
  if (!token) {
    const response = error(
      "UNAUTHENTICATED",
      "Không tìm thấy phiên đăng nhập.",
      401,
    );
    clearTokens(response);
    return response;
  }
  try {
    const result = await refresh(token);
    if (!result.ok) {
      const response = backendError(result);
      if (result.status === 401) clearTokens(response);
      return response;
    }
    const response = json({ authenticated: true });
    setTokens(response, result.data);
    return response;
  } catch (cause) {
    return infrastructureError(cause, "refresh");
  }
}

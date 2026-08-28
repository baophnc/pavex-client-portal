import type { NextRequest } from "next/server";

import { revokeRefreshToken } from "@/lib/auth/backend";
import { authEmpty } from "@/lib/auth/responses";
import {
  clearSessionCookies,
  readSessionTokens,
} from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const { refreshToken } = readSessionTokens(request);

  if (refreshToken) {
    try {
      const revoked = await revokeRefreshToken(refreshToken);

      if (!revoked) {
        console.error("[auth-session] logout revocation was rejected upstream.");
      }
    } catch {
      console.error("[auth-session] logout revocation failed.");
    }
  }

  const response = authEmpty();
  clearSessionCookies(response);

  return response;
}

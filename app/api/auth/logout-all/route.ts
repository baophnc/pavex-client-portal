import type { NextRequest } from "next/server";

import { authenticatedBackendRequest } from "@/lib/auth/authenticated-backend";
import { logoutAllSessions } from "@/lib/auth/backend";
import { authJson } from "@/lib/auth/responses";
import { clearSessionCookies } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const result = await authenticatedBackendRequest(
    request,
    "logout-all-sessions",
    logoutAllSessions,
  );

  if (!result.ok) {
    return result.response;
  }

  const response = authJson({ loggedOut: true });
  clearSessionCookies(response);
  return response;
}

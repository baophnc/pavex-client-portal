import { logout } from "@/lib/auth/backend";
import { empty } from "@/lib/auth/responses";
import { clearTokens, readTokens } from "@/lib/auth/session";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const token = readTokens(request).refreshToken;
  if (token) {
    try {
      await logout(token);
    } catch {
      console.error("[api:logout] backend unavailable");
    }
  }
  const response = empty();
  clearTokens(response);
  return response;
}

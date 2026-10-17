import "server-only";

import { type BackendResult, refreshAuthTokens } from "@/lib/auth/backend";
import type { AuthTokens } from "@/lib/auth/contracts";

const inFlightRefreshes = new Map<string, Promise<BackendResult<AuthTokens>>>();

/**
 * Coalesces concurrent refresh attempts inside one client BFF process.
 * A page can issue several API calls at once after the access cookie expires; without this guard
 * they all rotate the same refresh token, Auth sees the reuse and revokes every session.
 */
export function refreshSessionTokens(refreshToken: string) {
  const existing = inFlightRefreshes.get(refreshToken);
  if (existing) return existing;

  const pending = refreshAuthTokens(refreshToken).finally(() => {
    inFlightRefreshes.delete(refreshToken);
  });
  inFlightRefreshes.set(refreshToken, pending);
  return pending;
}

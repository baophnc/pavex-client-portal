import "server-only";

/**
 * Google OAuth client IDs are public identifiers, not secrets.
 *
 * Local development intentionally uses the same canonical client ID as the
 * Spring Boot auth-service fallback so a stale/missing frontend .env file
 * cannot generate a Google credential for a different audience.
 *
 * Production never falls back to the local client ID and must provide
 * GOOGLE_CLIENT_ID explicitly.
 */
const LOCAL_DEVELOPMENT_GOOGLE_CLIENT_ID =
  "718173529385-hden9ogj5u4br4bu6um7dk65jdodsnq2.apps.googleusercontent.com";

export function getGoogleClientId(): string | null {
  if (process.env.NODE_ENV !== "production") {
    return LOCAL_DEVELOPMENT_GOOGLE_CLIENT_ID;
  }

  return process.env.GOOGLE_CLIENT_ID?.trim() || null;
}

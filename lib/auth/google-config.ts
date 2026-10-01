import "server-only";

/**
 * The OAuth client of your own Google Cloud project (a public identifier, not a secret). It must be
 * the same GOOGLE_CLIENT_ID the backend verifies; without it the Google button is hidden.
 * Read at request time, so a changed .env.local only needs `pnpm dev` restarted.
 */
export function getGoogleClientId(): string | null {
  return process.env.GOOGLE_CLIENT_ID?.trim() || null;
}

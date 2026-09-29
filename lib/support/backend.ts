import "server-only";

import { apiFetch } from "@/lib/api/client";

/** Uploads of up to five 5 MB files need longer than the default API timeout. */
const SUBMIT_TIMEOUT_MS = 60_000;

export type SupportReceipt = { code: string; kind: string; createdAt: string };

export type SupportSubmitResult =
  | { ok: true; receipt: SupportReceipt }
  | { ok: false; status: number; code: string | null; message: string | null; retryAfter: string | null };

function record(value: unknown) {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function parseReceipt(value: unknown): SupportReceipt | null {
  const body = record(value);
  return body && typeof body.code === "string" && typeof body.kind === "string" && typeof body.createdAt === "string"
    ? { code: body.code, kind: body.kind, createdAt: body.createdAt }
    : null;
}

async function send(form: FormData, accessToken: string | undefined) {
  return apiFetch("/api/v1/support/requests", {
    method: "POST",
    body: form,
    headers: accessToken ? { authorization: `Bearer ${accessToken}` } : undefined,
    signal: AbortSignal.timeout(SUBMIT_TIMEOUT_MS),
  });
}

/**
 * Submits a support request, linked to the signed-in customer when their token is still valid.
 * An expired token must not block the form, so a 401 is retried anonymously.
 */
export async function submitSupportRequest(form: FormData, accessToken: string | undefined): Promise<SupportSubmitResult> {
  let response = await send(form, accessToken);
  if (response.status === 401 && accessToken) response = await send(form, undefined);

  const payload = (await response.json().catch(() => null)) as unknown;
  if (response.ok) {
    const receipt = parseReceipt(payload);
    if (receipt) return { ok: true, receipt };
    return { ok: false, status: 502, code: "INVALID_UPSTREAM_RESPONSE", message: null, retryAfter: null };
  }

  const body = record(payload);
  const nested = record(body?.error);
  const code = nested?.code ?? body?.code;
  const message = nested?.message ?? body?.message;
  return {
    ok: false,
    status: response.status,
    code: typeof code === "string" ? code : null,
    message: typeof message === "string" ? message : null,
    retryAfter: response.headers.get("retry-after"),
  };
}

import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type CustomerInvoice,
  type InvoiceListItem,
  type InvoiceStatus,
  type PayoutAccount,
  type PayoutAccountInput,
  type QrPaymentIntent,
  type SettlementStatement,
  type SettlementStatementDetail,
  parseCustomerInvoice,
  parseInvoiceList,
  parsePayoutAccount,
  parseQrPaymentIntent,
  parseSettlementStatementDetail,
  parseSettlementStatements,
} from "./contracts";

async function readJson(response: Response) {
  try {
    return await response.json() as unknown;
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid billing data.",
      { cause },
    );
  }
}

function failureFrom(response: Response): BackendFailure {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

function bearer(accessToken: string) {
  return { authorization: `Bearer ${accessToken}` };
}

export async function getMyInvoices(
  accessToken: string,
  status?: InvoiceStatus,
): Promise<BackendResult<InvoiceListItem[]>> {
  const search = new URLSearchParams();
  if (status) search.set("status", status);
  const suffix = search.size ? `?${search}` : "";
  const response = await apiFetch(`/api/v1/billing/invoices${suffix}`, {
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const invoices = parseInvoiceList(await readJson(response));
  if (!invoices) {
    throw new ApiClientError("invalid-response", "Invalid invoice list response.");
  }

  return { ok: true, data: invoices };
}

export async function getMyInvoice(
  accessToken: string,
  invoiceId: string,
): Promise<BackendResult<CustomerInvoice>> {
  const response = await apiFetch(
    `/api/v1/billing/invoices/${encodeURIComponent(invoiceId)}`,
    { headers: bearer(accessToken) },
  );

  if (!response.ok) return failureFrom(response);
  const invoice = parseCustomerInvoice(await readJson(response));
  if (!invoice) {
    throw new ApiClientError("invalid-response", "Invalid invoice detail response.");
  }

  return { ok: true, data: invoice };
}

export async function createMyQrPayment(
  accessToken: string,
  invoiceId: string,
): Promise<BackendResult<QrPaymentIntent>> {
  const response = await apiFetch(
    `/api/v1/billing/invoices/${encodeURIComponent(invoiceId)}/payments/qr`,
    {
      method: "POST",
      headers: bearer(accessToken),
      body: JSON.stringify({}),
    },
  );

  if (!response.ok) return failureFrom(response);
  const payment = parseQrPaymentIntent(await readJson(response));
  if (!payment) {
    throw new ApiClientError("invalid-response", "Invalid QR payment response.");
  }

  return { ok: true, data: payment };
}

export async function getMyStatements(
  accessToken: string,
): Promise<BackendResult<SettlementStatement[]>> {
  const response = await apiFetch("/api/v1/billing/statements", {
    headers: bearer(accessToken),
  });

  if (!response.ok) return failureFrom(response);
  const statements = parseSettlementStatements(await readJson(response));
  if (!statements) {
    throw new ApiClientError("invalid-response", "Invalid settlement statement list response.");
  }

  return { ok: true, data: statements };
}

export async function getMyStatement(
  accessToken: string,
  statementId: string,
): Promise<BackendResult<SettlementStatementDetail>> {
  const response = await apiFetch(
    `/api/v1/billing/statements/${encodeURIComponent(statementId)}`,
    { headers: bearer(accessToken) },
  );

  if (!response.ok) return failureFrom(response);
  const statement = parseSettlementStatementDetail(await readJson(response));
  if (!statement) {
    throw new ApiClientError("invalid-response", "Invalid settlement statement response.");
  }

  return { ok: true, data: statement };
}

/** The merchant's payout account, or null when none is registered yet. */
export async function getMyPayoutAccount(
  accessToken: string,
): Promise<BackendResult<PayoutAccount | null>> {
  const response = await apiFetch("/api/v1/billing/payout-account", {
    headers: bearer(accessToken),
  });

  if (response.status === 404) return { ok: true, data: null };
  if (!response.ok) return failureFrom(response);
  const account = parsePayoutAccount(await readJson(response));
  if (!account) {
    throw new ApiClientError("invalid-response", "Invalid payout account response.");
  }

  return { ok: true, data: account };
}

export async function updateMyPayoutAccount(
  accessToken: string,
  input: PayoutAccountInput,
): Promise<BackendResult<PayoutAccount>> {
  const response = await apiFetch("/api/v1/billing/payout-account", {
    method: "PUT",
    headers: bearer(accessToken),
    body: JSON.stringify(input),
  });

  if (!response.ok) return failureFrom(response);
  const account = parsePayoutAccount(await readJson(response));
  if (!account) {
    throw new ApiClientError("invalid-response", "Invalid payout account response.");
  }

  return { ok: true, data: account };
}

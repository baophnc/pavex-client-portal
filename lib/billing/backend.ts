import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";
import type { BackendFailure, BackendResult } from "@/lib/auth/backend";

import {
  type CustomerInvoice,
  type InvoiceListItem,
  type InvoiceStatus,
  type QrPaymentIntent,
  parseCustomerInvoice,
  parseInvoiceList,
  parseQrPaymentIntent,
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

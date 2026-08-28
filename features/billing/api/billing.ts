import {
  type CustomerInvoice,
  type InvoiceListItem,
  type InvoiceStatus,
  type QrPaymentIntent,
  parseCustomerInvoice,
  parseInvoiceList,
  parseQrPaymentIntent,
} from "@/lib/billing/contracts";

type ErrorPayload = { error?: { code?: unknown; message?: unknown } };

export class BillingRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "BillingRequestError";
  }
}

async function request(path: string, init?: RequestInit) {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: init?.body === undefined
        ? init?.headers
        : { "content-type": "application/json", ...init.headers },
    });
  } catch {
    throw new BillingRequestError(
      "Không thể kết nối máy chủ. Vui lòng thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = await response.json().catch(() => null) as unknown;
  if (!response.ok) {
    const error = payload as ErrorPayload;
    throw new BillingRequestError(
      typeof error?.error?.message === "string"
        ? error.error.message
        : "Không thể xử lý yêu cầu thanh toán. Vui lòng thử lại.",
      typeof error?.error?.code === "string"
        ? error.error.code
        : "REQUEST_FAILED",
      response.status,
    );
  }

  return payload;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export async function listMyInvoices(status?: InvoiceStatus): Promise<InvoiceListItem[]> {
  const search = new URLSearchParams();
  if (status) search.set("status", status);
  const suffix = search.size ? `?${search}` : "";
  const payload = record(await request(`/api/billing/invoices${suffix}`));
  const invoices = parseInvoiceList(payload?.invoices);
  if (!invoices) throw invalidResponse();
  return invoices;
}

export async function getMyInvoiceDetail(invoiceId: string): Promise<CustomerInvoice> {
  const payload = record(await request(`/api/billing/invoices/${encodeURIComponent(invoiceId)}`));
  const invoice = parseCustomerInvoice(payload?.invoice);
  if (!invoice) throw invalidResponse();
  return invoice;
}

export async function createPayOsPayment(invoiceId: string): Promise<QrPaymentIntent> {
  const payload = record(await request(
    `/api/billing/invoices/${encodeURIComponent(invoiceId)}/payments/qr`,
    { method: "POST", body: JSON.stringify({}) },
  ));
  const payment = parseQrPaymentIntent(payload?.payment);
  if (!payment) throw invalidResponse();
  return payment;
}

function invalidResponse() {
  return new BillingRequestError(
    "Dữ liệu hóa đơn trả về không hợp lệ.",
    "INVALID_RESPONSE",
    502,
  );
}

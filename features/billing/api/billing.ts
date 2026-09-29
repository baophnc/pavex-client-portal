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

export async function listMyStatements(): Promise<SettlementStatement[]> {
  const payload = record(await request("/api/billing/statements"));
  const statements = parseSettlementStatements(payload?.statements);
  if (!statements) throw invalidResponse();
  return statements;
}

export async function getMyStatementDetail(statementId: string): Promise<SettlementStatementDetail> {
  const payload = record(await request(`/api/billing/statements/${encodeURIComponent(statementId)}`));
  const statement = parseSettlementStatementDetail(payload?.statement);
  if (!statement) throw invalidResponse();
  return statement;
}

export async function getMyPayoutAccount(): Promise<PayoutAccount | null> {
  const payload = record(await request("/api/billing/payout-account"));
  if (payload?.account === null) return null;
  const account = parsePayoutAccount(payload?.account);
  if (!account) throw invalidResponse();
  return account;
}

export async function saveMyPayoutAccount(input: PayoutAccountInput): Promise<PayoutAccount> {
  const payload = record(await request("/api/billing/payout-account", { method: "PUT", body: JSON.stringify(input) }));
  const account = parsePayoutAccount(payload?.account);
  if (!account) throw invalidResponse();
  return account;
}

function invalidResponse() {
  return new BillingRequestError(
    "Dữ liệu hóa đơn trả về không hợp lệ.",
    "INVALID_RESPONSE",
    502,
  );
}

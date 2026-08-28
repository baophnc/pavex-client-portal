export const invoiceStatuses = [
  "Issued",
  "PartiallyPaid",
  "Paid",
  "Cancelled",
] as const;

export const invoicePaymentMethods = ["Cash", "Qr"] as const;
export const invoicePaymentStatuses = [
  "Pending",
  "Completed",
  "Cancelled",
  "Expired",
] as const;

export type InvoiceStatus = (typeof invoiceStatuses)[number];
export type InvoicePaymentMethod = (typeof invoicePaymentMethods)[number];
export type InvoicePaymentStatus = (typeof invoicePaymentStatuses)[number];

export type InvoiceListItem = {
  id: string;
  invoiceNumber: string;
  merchantId: string;
  status: InvoiceStatus;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  issuedAt: string;
  dueAt: string;
};

export type InvoiceLine = {
  id: string;
  sequence: number;
  shipmentId: string;
  trackingCode: string;
  amount: number;
};

export type InvoicePayment = {
  id: string;
  method: InvoicePaymentMethod;
  status: InvoicePaymentStatus;
  amount: number;
  reference: string;
  provider: string | null;
  providerPaymentId: string | null;
  providerReference: string | null;
  checkoutUrl: string | null;
  qrPayload: string | null;
  qrExpiresAt: string | null;
  collectedByUserId: string | null;
  completedAt: string | null;
  createdAt: string;
};

export type CustomerInvoice = InvoiceListItem & {
  currency: string;
  paidAt: string | null;
  note: string | null;
  lines: InvoiceLine[];
  payments: InvoicePayment[];
};

export type QrPaymentIntent = {
  paymentId: string;
  invoiceId: string;
  amount: number;
  currency: string;
  reference: string;
  provider: string;
  providerPaymentId: string;
  providerReference: string | null;
  checkoutUrl: string | null;
  qrPayload: string;
  expiresAt: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isUuid(value: unknown): value is string {
  return isString(value) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function isDate(value: unknown): value is string {
  return isString(value) && !Number.isNaN(Date.parse(value));
}

function isNullableDate(value: unknown): value is string | null {
  return value === null || isDate(value);
}

function isInvoiceStatus(value: unknown): value is InvoiceStatus {
  return invoiceStatuses.includes(value as InvoiceStatus);
}

function isPaymentMethod(value: unknown): value is InvoicePaymentMethod {
  return invoicePaymentMethods.includes(value as InvoicePaymentMethod);
}

function isPaymentStatus(value: unknown): value is InvoicePaymentStatus {
  return invoicePaymentStatuses.includes(value as InvoicePaymentStatus);
}

function isSafeHttpUrl(value: unknown): value is string | null {
  if (value === null) return true;
  if (!isString(value)) return false;

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isInvoiceId(value: string) {
  return isUuid(value);
}

export function parseInvoiceListItem(value: unknown): InvoiceListItem | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !isString(value.invoiceNumber) ||
    !isUuid(value.merchantId) ||
    !isInvoiceStatus(value.status) ||
    !isNumber(value.totalAmount) ||
    !isNumber(value.paidAmount) ||
    !isNumber(value.balanceAmount) ||
    !isDate(value.issuedAt) ||
    !isDate(value.dueAt)
  ) {
    return null;
  }

  return value as InvoiceListItem;
}

export function parseInvoiceList(value: unknown): InvoiceListItem[] | null {
  if (!Array.isArray(value)) return null;
  const items = value.map(parseInvoiceListItem);
  return items.every((item): item is InvoiceListItem => item !== null)
    ? items
    : null;
}

function parseInvoiceLine(value: unknown): InvoiceLine | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !Number.isInteger(value.sequence) ||
    !isUuid(value.shipmentId) ||
    !isString(value.trackingCode) ||
    !isNumber(value.amount)
  ) {
    return null;
  }

  return value as InvoiceLine;
}

function parseInvoicePayment(value: unknown): InvoicePayment | null {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    !isPaymentMethod(value.method) ||
    !isPaymentStatus(value.status) ||
    !isNumber(value.amount) ||
    !isString(value.reference) ||
    !isNullableString(value.provider) ||
    !isNullableString(value.providerPaymentId) ||
    !isNullableString(value.providerReference) ||
    !isSafeHttpUrl(value.checkoutUrl) ||
    !isNullableString(value.qrPayload) ||
    !isNullableDate(value.qrExpiresAt) ||
    !(value.collectedByUserId === null || isUuid(value.collectedByUserId)) ||
    !isNullableDate(value.completedAt) ||
    !isDate(value.createdAt)
  ) {
    return null;
  }

  return value as InvoicePayment;
}

export function parseCustomerInvoice(value: unknown): CustomerInvoice | null {
  if (!isRecord(value)) return null;
  const summary = parseInvoiceListItem(value);
  if (
    !summary ||
    !isString(value.currency) ||
    !isNullableDate(value.paidAt) ||
    !isNullableString(value.note) ||
    !Array.isArray(value.lines) ||
    !Array.isArray(value.payments)
  ) {
    return null;
  }

  const lines = value.lines.map(parseInvoiceLine);
  const payments = value.payments.map(parseInvoicePayment);
  if (
    !lines.every((item): item is InvoiceLine => item !== null) ||
    !payments.every((item): item is InvoicePayment => item !== null)
  ) {
    return null;
  }

  return {
    ...summary,
    currency: value.currency,
    paidAt: value.paidAt,
    note: value.note,
    lines,
    payments,
  };
}

export function parseQrPaymentIntent(value: unknown): QrPaymentIntent | null {
  if (
    !isRecord(value) ||
    !isUuid(value.paymentId) ||
    !isUuid(value.invoiceId) ||
    !isNumber(value.amount) ||
    !isString(value.currency) ||
    !isString(value.reference) ||
    !isString(value.provider) ||
    !isString(value.providerPaymentId) ||
    !isNullableString(value.providerReference) ||
    !isSafeHttpUrl(value.checkoutUrl) ||
    !isString(value.qrPayload) ||
    !isDate(value.expiresAt)
  ) {
    return null;
  }

  return value as QrPaymentIntent;
}

export const invoiceStatuses = [
  "ISSUED",
  "PARTIALLY_PAID",
  "PAID",
  "CANCELLED",
] as const;

/** COD_OFFSET: fees settled from the merchant's own COD at settlement. */
export const invoicePaymentMethods = ["CASH", "QR", "COD_OFFSET"] as const;
export const invoicePaymentStatuses = [
  "PENDING",
  "COMPLETED",
  "CANCELLED",
  "EXPIRED",
] as const;
export const payoutStatuses = ["NOT_REQUIRED", "PENDING", "PAID"] as const;

export type InvoiceStatus = (typeof invoiceStatuses)[number];
export type InvoicePaymentMethod = (typeof invoicePaymentMethods)[number];
export type InvoicePaymentStatus = (typeof invoicePaymentStatuses)[number];
export type PayoutStatus = (typeof payoutStatuses)[number];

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
  cancelledAt: string | null;
  cancellationReason: string | null;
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

/** One COD settlement period: COD is offset against the shipping fees, the rest is paid out. */
export type SettlementStatement = {
  id: string;
  statementNumber: string;
  merchantId: string;
  cutoffAt: string;
  codTotal: number;
  feeTotal: number;
  offsetAmount: number;
  payoutAmount: number;
  payoutStatus: PayoutStatus;
  payoutReference: string | null;
  payoutBankName: string | null;
  payoutAccountNumber: string | null;
  payoutAccountName: string | null;
  paidAt: string | null;
  invoice: InvoiceListItem | null;
  createdAt: string;
};

export type SettlementCodLine = {
  shipmentId: string;
  trackingCode: string;
  codAmount: number;
  collectedAt: string;
  approvedAt: string | null;
};

export type SettlementFeeLine = {
  shipmentId: string;
  trackingCode: string;
  amount: number;
  shippingFeePayer: string;
  finalStatus: string;
  closedAt: string;
};

export type SettlementStatementDetail = {
  statement: SettlementStatement;
  codLines: SettlementCodLine[];
  feeLines: SettlementFeeLine[];
};

export type PayoutAccount = {
  merchantId: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  updatedAt: string;
};

export type PayoutAccountInput = {
  bankName: string;
  accountNumber: string;
  accountName: string;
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

/**
 * Reads an enum value. Kotlin services send UPPER_SNAKE_CASE; the legacy core-api sent
 * PascalCase ("PartiallyPaid", "Qr"), which is normalized to the same values.
 */
function enumValue<T extends string>(allowed: readonly T[], value: unknown): T | null {
  if (!isString(value)) return null;
  const normalized = value.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase();
  return allowed.includes(normalized as T) ? normalized as T : null;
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

export function isStatementId(value: string) {
  return isUuid(value);
}

export function parseInvoiceStatus(value: unknown): InvoiceStatus | null {
  return enumValue(invoiceStatuses, value);
}

export function parseInvoiceListItem(value: unknown): InvoiceListItem | null {
  if (!isRecord(value)) return null;
  const status = parseInvoiceStatus(value.status);
  if (
    !status ||
    !isUuid(value.id) ||
    !isString(value.invoiceNumber) ||
    !isUuid(value.merchantId) ||
    !isNumber(value.totalAmount) ||
    !isNumber(value.paidAmount) ||
    !isNumber(value.balanceAmount) ||
    !isDate(value.issuedAt) ||
    !isDate(value.dueAt)
  ) {
    return null;
  }

  return {
    id: value.id,
    invoiceNumber: value.invoiceNumber,
    merchantId: value.merchantId,
    status,
    totalAmount: value.totalAmount,
    paidAmount: value.paidAmount,
    balanceAmount: value.balanceAmount,
    issuedAt: value.issuedAt,
    dueAt: value.dueAt,
  };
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
  if (!isRecord(value)) return null;
  const method = enumValue(invoicePaymentMethods, value.method);
  const status = enumValue(invoicePaymentStatuses, value.status);
  if (
    !method ||
    !status ||
    !isUuid(value.id) ||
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

  return {
    id: value.id,
    method,
    status,
    amount: value.amount,
    reference: value.reference,
    provider: value.provider,
    providerPaymentId: value.providerPaymentId,
    providerReference: value.providerReference,
    checkoutUrl: value.checkoutUrl,
    qrPayload: value.qrPayload,
    qrExpiresAt: value.qrExpiresAt,
    collectedByUserId: value.collectedByUserId as string | null,
    completedAt: value.completedAt,
    createdAt: value.createdAt,
  };
}

export function parseCustomerInvoice(value: unknown): CustomerInvoice | null {
  if (!isRecord(value)) return null;
  const summary = parseInvoiceListItem(value);
  const cancelledAt = value.cancelledAt ?? null;
  const cancellationReason = value.cancellationReason ?? null;
  if (
    !summary ||
    !isString(value.currency) ||
    !isNullableDate(value.paidAt) ||
    !isNullableDate(cancelledAt) ||
    !isNullableString(cancellationReason) ||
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
    cancelledAt,
    cancellationReason,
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

export function parseSettlementStatement(value: unknown): SettlementStatement | null {
  if (!isRecord(value)) return null;
  const payoutStatus = enumValue(payoutStatuses, value.payoutStatus);
  const invoice = value.invoice === null ? null : parseInvoiceListItem(value.invoice);
  if (
    !payoutStatus ||
    (value.invoice !== null && !invoice) ||
    !isUuid(value.id) ||
    !isString(value.statementNumber) ||
    !isUuid(value.merchantId) ||
    !isDate(value.cutoffAt) ||
    !isNumber(value.codTotal) ||
    !isNumber(value.feeTotal) ||
    !isNumber(value.offsetAmount) ||
    !isNumber(value.payoutAmount) ||
    !isNullableString(value.payoutReference) ||
    !isNullableString(value.payoutBankName) ||
    !isNullableString(value.payoutAccountNumber) ||
    !isNullableString(value.payoutAccountName) ||
    !isNullableDate(value.paidAt) ||
    !isDate(value.createdAt)
  ) {
    return null;
  }

  return {
    id: value.id,
    statementNumber: value.statementNumber,
    merchantId: value.merchantId,
    cutoffAt: value.cutoffAt,
    codTotal: value.codTotal,
    feeTotal: value.feeTotal,
    offsetAmount: value.offsetAmount,
    payoutAmount: value.payoutAmount,
    payoutStatus,
    payoutReference: value.payoutReference,
    payoutBankName: value.payoutBankName,
    payoutAccountNumber: value.payoutAccountNumber,
    payoutAccountName: value.payoutAccountName,
    paidAt: value.paidAt,
    invoice,
    createdAt: value.createdAt,
  };
}

export function parseSettlementStatements(value: unknown): SettlementStatement[] | null {
  if (!Array.isArray(value)) return null;
  const items = value.map(parseSettlementStatement);
  return items.every((item): item is SettlementStatement => item !== null) ? items : null;
}

export function parseSettlementStatementDetail(value: unknown): SettlementStatementDetail | null {
  if (!isRecord(value) || !Array.isArray(value.codLines) || !Array.isArray(value.feeLines)) return null;
  const statement = parseSettlementStatement(value.statement);
  const codLines = value.codLines.every((line) =>
    isRecord(line) &&
    isUuid(line.shipmentId) &&
    isString(line.trackingCode) &&
    isNumber(line.codAmount) &&
    isDate(line.collectedAt) &&
    isNullableDate(line.approvedAt));
  const feeLines = value.feeLines.every((line) =>
    isRecord(line) &&
    isUuid(line.shipmentId) &&
    isString(line.trackingCode) &&
    isNumber(line.amount) &&
    isString(line.shippingFeePayer) &&
    isString(line.finalStatus) &&
    isDate(line.closedAt));
  if (!statement || !codLines || !feeLines) return null;

  return {
    statement,
    codLines: value.codLines as SettlementCodLine[],
    feeLines: value.feeLines as SettlementFeeLine[],
  };
}

export function parsePayoutAccount(value: unknown): PayoutAccount | null {
  if (
    !isRecord(value) ||
    !isUuid(value.merchantId) ||
    !isString(value.bankName) ||
    !isString(value.accountNumber) ||
    !isString(value.accountName) ||
    !isDate(value.updatedAt)
  ) {
    return null;
  }

  return value as PayoutAccount;
}

/** Matches the Billing API: 6-20 digits once spaces, dots and dashes are removed. */
export function normalizeBankAccountNumber(value: string) {
  return value.replace(/[\s.-]/g, "");
}

export function parsePayoutAccountInput(value: unknown): PayoutAccountInput | null {
  if (!isRecord(value)) return null;
  const bankName = isString(value.bankName) ? value.bankName.trim() : "";
  const accountNumber = isString(value.accountNumber) ? normalizeBankAccountNumber(value.accountNumber) : "";
  const accountName = isString(value.accountName) ? value.accountName.trim() : "";
  if (
    !bankName || bankName.length > 100 ||
    !/^\d{6,20}$/.test(accountNumber) ||
    !accountName || accountName.length > 200
  ) {
    return null;
  }

  return { bankName, accountNumber, accountName };
}

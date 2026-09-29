import type {
  InvoicePayment,
  InvoicePaymentStatus,
  InvoiceStatus,
  PayoutStatus,
} from "./contracts";

export const invoiceStatusLabels: Record<InvoiceStatus, string> = {
  ISSUED: "Chờ thanh toán",
  PARTIALLY_PAID: "Thanh toán một phần",
  PAID: "Đã thanh toán",
  CANCELLED: "Đã hủy",
};

export const paymentStatusLabels: Record<InvoicePaymentStatus, string> = {
  PENDING: "Đang chờ",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
  EXPIRED: "Hết hạn",
};

export const payoutStatusLabels: Record<PayoutStatus, string> = {
  NOT_REQUIRED: "Không có tiền chuyển",
  PENDING: "Chờ chuyển khoản",
  PAID: "Đã chuyển khoản",
};

export function paymentMethodLabel(payment: Pick<InvoicePayment, "method" | "provider">) {
  switch (payment.method) {
    case "QR":
      return payment.provider === "payos" ? "QR · PayOS" : "Mã QR";
    case "COD_OFFSET":
      return "Cấn trừ tiền thu hộ";
    case "CASH":
      return "Tiền mặt";
  }
}

export function formatVnd(value: number, currency = "VND") {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatBillingDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(new Date(value));
}

export function formatBillingDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

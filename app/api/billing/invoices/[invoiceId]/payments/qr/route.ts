import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { createMyQrPayment } from "@/lib/billing/backend";
import { isInvoiceId } from "@/lib/billing/contracts";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ invoiceId: string }> },
) {
  const { invoiceId } = await context.params;
  if (!isInvoiceId(invoiceId)) return notFound();

  const result = await authenticatedBackendRequest(
    request,
    "create-invoice-qr-payment",
    (accessToken) => createMyQrPayment(accessToken, invoiceId),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError("PAYMENT_FORBIDDEN", "Tài khoản chưa có quyền thanh toán hóa đơn này.", 403);
      }
      if (failure.status === 409) {
        return authError("PAYMENT_CONFLICT", "Hóa đơn vừa thay đổi hoặc hiện không thể thanh toán.", 409);
      }
      if (failure.status === 503) {
        return authError("PAYMENT_UNAVAILABLE", "Cổng thanh toán PayOS tạm thời chưa sẵn sàng. Vui lòng thử lại sau.", 503);
      }
      if (failure.status === 400) {
        return authError("INVALID_PAYMENT", "Số dư hóa đơn hiện không thể tạo yêu cầu thanh toán mới.", 400);
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ payment: result.data }), result);
}

function notFound() {
  return authError("INVOICE_NOT_FOUND", "Không tìm thấy hóa đơn này.", 404);
}

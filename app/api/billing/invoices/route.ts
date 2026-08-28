import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getMyInvoices } from "@/lib/billing/backend";
import {
  type InvoiceStatus,
  invoiceStatuses,
} from "@/lib/billing/contracts";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const rawStatus = request.nextUrl.searchParams.get("status");
  const status = rawStatus && invoiceStatuses.includes(rawStatus as InvoiceStatus)
    ? rawStatus as InvoiceStatus
    : undefined;

  if (rawStatus && !status) {
    return authError("INVALID_INVOICE_STATUS", "Trạng thái hóa đơn không hợp lệ.", 400);
  }

  const result = await authenticatedBackendRequest(
    request,
    "get-my-invoices",
    (accessToken) => getMyInvoices(accessToken, status),
    (failure) => failure.status === 403
      ? authError("BILLING_FORBIDDEN", "Tài khoản chưa có quyền xem hóa đơn Merchant.", 403)
      : null,
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ invoices: result.data }), result);
}

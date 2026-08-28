import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { authError, authJson } from "@/lib/auth/responses";
import { getMyInvoice } from "@/lib/billing/backend";
import { isInvoiceId } from "@/lib/billing/contracts";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ invoiceId: string }> },
) {
  const { invoiceId } = await context.params;
  if (!isInvoiceId(invoiceId)) return notFound();

  const result = await authenticatedBackendRequest(
    request,
    "get-my-invoice",
    (accessToken) => getMyInvoice(accessToken, invoiceId),
    (failure) => {
      if (failure.status === 404) return notFound();
      if (failure.status === 403) {
        return authError("BILLING_FORBIDDEN", "Tài khoản chưa có quyền xem hóa đơn Merchant.", 403);
      }
      return null;
    },
  );

  if (!result.ok) return result.response;
  return finalizeAuthenticatedResponse(authJson({ invoice: result.data }), result);
}

function notFound() {
  return authError("INVOICE_NOT_FOUND", "Không tìm thấy hóa đơn này.", 404);
}

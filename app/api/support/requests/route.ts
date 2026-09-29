import type { NextRequest } from "next/server";

import { ApiClientError } from "@/lib/api/client";
import { authError, authJson } from "@/lib/auth/responses";
import { readSessionTokens } from "@/lib/auth/session";
import { submitSupportRequest } from "@/lib/support/backend";

export const runtime = "nodejs";

const kinds = { contact: "CONTACT", support: "SUPPORT", claim: "CLAIM", career: "CAREER" } as const;
const MAX_FILES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function text(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

const upstreamMessages: Record<string, string> = {
  support_request_rate_limited: "Bạn đã gửi nhiều yêu cầu trong một giờ qua. Vui lòng thử lại sau.",
  support_attachment_invalid: "Tệp đính kèm không hợp lệ: chỉ nhận ảnh JPG, PNG, WEBP hoặc PDF, mỗi tệp dưới 5 MB, tối đa 5 tệp.",
  support_attachments_not_allowed: "Chỉ khiếu nại mới được đính kèm tệp.",
};

export async function POST(request: NextRequest) {
  let incoming: FormData;
  try {
    incoming = await request.formData();
  } catch {
    return authError("INVALID_SUPPORT_REQUEST", "Không đọc được dữ liệu biểu mẫu. Vui lòng thử lại.", 400);
  }

  const kind = kinds[text(incoming, "kind") as keyof typeof kinds];
  if (!kind) {
    return authError("INVALID_SUPPORT_REQUEST", "Loại yêu cầu không hợp lệ.", 400);
  }

  const files = incoming.getAll("attachments").filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > MAX_FILES || files.some((file) => file.size > MAX_FILE_BYTES)) {
    return authError("SUPPORT_ATTACHMENT_INVALID", upstreamMessages.support_attachment_invalid, 400);
  }

  const amount = text(incoming, "claimedAmount");
  const payload = {
    kind,
    fullName: text(incoming, "fullName") ?? "",
    email: text(incoming, "email") ?? "",
    phone: text(incoming, "phone"),
    topic: text(incoming, "topic") ?? "",
    trackingCode: text(incoming, "trackingCode"),
    incidentDate: text(incoming, "incidentDate"),
    claimedAmount: amount && /^\d{1,13}$/.test(amount) ? Number(amount) : null,
    portfolioUrl: text(incoming, "portfolioUrl"),
    message: text(incoming, "message") ?? "",
    website: text(incoming, "website"),
  };

  const outgoing = new FormData();
  outgoing.append("request", new Blob([JSON.stringify(payload)], { type: "application/json" }));
  files.forEach((file) => outgoing.append("attachments", file, file.name));

  try {
    const result = await submitSupportRequest(outgoing, readSessionTokens(request).accessToken);
    if (result.ok) return authJson({ receipt: result.receipt }, 201);

    if (result.status === 429) {
      return authError(
        "RATE_LIMITED",
        result.code === "support_request_rate_limited"
          ? upstreamMessages.support_request_rate_limited
          : "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.",
        429,
        result.retryAfter,
      );
    }
    if (result.status === 400 || result.status === 413) {
      // Partners validates in Vietnamese; its message is safe to show as is.
      const message = (result.code && upstreamMessages[result.code]) ??
        (result.code === "invalid_support_request" && result.message ? result.message : null) ??
        "Vui lòng kiểm tra lại thông tin trong biểu mẫu.";
      return authError((result.code ?? "INVALID_SUPPORT_REQUEST").toUpperCase(), message, 400);
    }
    return authError("SUPPORT_SERVICE_ERROR", "Chưa gửi được yêu cầu. Vui lòng thử lại sau ít phút.", 502);
  } catch (error) {
    if (error instanceof ApiClientError) {
      console.error(`[support] submit failed: ${error.kind}`);
      return authError("SUPPORT_SERVICE_UNAVAILABLE", "Không thể kết nối máy chủ Pavex. Vui lòng thử lại sau.", 503);
    }
    console.error("[support] submit failed unexpectedly.");
    return authError("INTERNAL_ERROR", "Đã xảy ra lỗi khi gửi yêu cầu. Vui lòng thử lại sau.", 500);
  }
}

import type { NextRequest } from "next/server";

import {
  authenticatedBackendRequest,
  finalizeAuthenticatedResponse,
} from "@/lib/auth/authenticated-backend";
import { uploadAvatar } from "@/lib/auth/backend";
import { authError, authJson } from "@/lib/auth/responses";

export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: NextRequest) {
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return authError("INVALID_AVATAR", "Không đọc được ảnh tải lên.", 400);
  }

  if (!(file instanceof File) || !ACCEPTED.includes(file.type)) {
    return authError("INVALID_AVATAR", "Chỉ nhận ảnh JPG, PNG hoặc WEBP.", 400);
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return authError("INVALID_AVATAR", "Ảnh đại diện phải nhỏ hơn 2 MB.", 400);
  }

  const result = await authenticatedBackendRequest(
    request,
    "upload-avatar",
    (accessToken) => uploadAvatar(accessToken, file),
    (failure) =>
      failure.status === 400
        ? authError("INVALID_AVATAR", failure.upstreamMessage ?? "Ảnh đại diện không hợp lệ.", 400)
        : null,
  );

  if (!result.ok) {
    return result.response;
  }

  return finalizeAuthenticatedResponse(authJson({ avatarUrl: result.data.avatarUrl }), result);
}

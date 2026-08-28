import type { NextRequest } from "next/server";

import { acceptInvitation } from "@/lib/auth/backend";
import { parseAcceptInviteInput } from "@/lib/auth/contracts";
import {
  authError,
  authJson,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";

export const runtime = "nodejs";

const INVALID_INVITATION_MESSAGE =
  "Lời mời không hợp lệ, đã hết hạn hoặc đã được sử dụng.";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError(
      "INVALID_INVITATION_REQUEST",
      INVALID_INVITATION_MESSAGE,
      400,
    );
  }

  const input = parseAcceptInviteInput(body);

  if (!input) {
    return authError(
      "INVALID_INVITATION_REQUEST",
      "Liên kết mời hoặc mật khẩu chưa đáp ứng yêu cầu.",
      400,
    );
  }

  try {
    const result = await acceptInvitation(input);

    if (!result.ok) {
      if (result.status === 400) {
        return authError(
          "INVALID_INVITATION",
          INVALID_INVITATION_MESSAGE,
          400,
        );
      }

      if (result.status === 409) {
        return authError(
          "INVITATION_ALREADY_ACCEPTED",
          "Tài khoản này đã được kích hoạt trước đó. Hãy đăng nhập để tiếp tục.",
          409,
        );
      }

      return backendFailureResponse(result);
    }

    return authJson({ activated: true });
  } catch (error) {
    return infrastructureErrorResponse(error, "accept-invite");
  }
}

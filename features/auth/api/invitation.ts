import { getClientErrorDetails } from "@/lib/auth/client-error";

export type AcceptInvitationInput = {
  token: string;
  password: string;
};

export class InvitationRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 0,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "InvitationRequestError";
  }
}

export async function acceptInvitation(input: AcceptInvitationInput) {
  let response: Response;

  try {
    response = await fetch("/api/auth/accept-invite", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(input),
    });
  } catch {
    throw new InvitationRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const error = getClientErrorDetails(
      response,
      payload,
      "REQUEST_FAILED",
      "Không thể kích hoạt tài khoản. Vui lòng thử lại.",
    );

    throw new InvitationRequestError(
      error.message,
      error.code,
      error.status,
      error.retryAfterSeconds,
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("activated" in payload) ||
    payload.activated !== true
  ) {
    throw new InvitationRequestError(
      "Phản hồi kích hoạt tài khoản không hợp lệ. Vui lòng thử lại.",
      "INVALID_RESPONSE",
      502,
    );
  }
}

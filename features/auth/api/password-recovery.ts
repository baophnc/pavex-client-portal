import { getClientErrorDetails } from "@/lib/auth/client-error";

export type ResetPasswordInput = {
  token: string;
  newPassword: string;
};

export class PasswordRecoveryRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 0,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "PasswordRecoveryRequestError";
  }
}

async function post(path: string, body: unknown) {
  let response: Response;

  try {
    response = await fetch(path, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new PasswordRecoveryRequestError(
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
      "Không thể xử lý yêu cầu. Vui lòng thử lại.",
    );

    throw new PasswordRecoveryRequestError(
      error.message,
      error.code,
      error.status,
      error.retryAfterSeconds,
    );
  }

  return payload;
}

export async function requestPasswordReset(email: string) {
  const payload = await post("/api/auth/forgot-password", { email });

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("sent" in payload) ||
    payload.sent !== true
  ) {
    throw invalidResponse("Phản hồi gửi email không hợp lệ. Vui lòng thử lại.");
  }
}

export async function resetPassword(input: ResetPasswordInput) {
  const payload = await post("/api/auth/reset-password", input);

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("reset" in payload) ||
    payload.reset !== true
  ) {
    throw invalidResponse(
      "Phản hồi đặt lại mật khẩu không hợp lệ. Vui lòng thử lại.",
    );
  }
}

function invalidResponse(message: string) {
  return new PasswordRecoveryRequestError(message, "INVALID_RESPONSE", 502);
}

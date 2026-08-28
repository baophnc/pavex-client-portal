import { getClientErrorDetails } from "@/lib/auth/client-error";

export type RegistrationInput = {
  email: string;
  password: string;
};

export class RegistrationRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 0,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "RegistrationRequestError";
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
    throw new RegistrationRequestError(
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

    throw new RegistrationRequestError(
      error.message,
      error.code,
      error.status,
      error.retryAfterSeconds,
    );
  }

  return payload;
}

export async function registerCustomer(input: RegistrationInput) {
  const payload = await post("/api/auth/register", input);

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("registered" in payload) ||
    payload.registered !== true
  ) {
    throw invalidResponse("Phản hồi đăng ký không hợp lệ. Vui lòng thử lại.");
  }
}

export async function verifyEmail(token: string) {
  const payload = await post("/api/auth/verify-email", { token });

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("verified" in payload) ||
    payload.verified !== true
  ) {
    throw invalidResponse("Phản hồi xác minh không hợp lệ. Vui lòng thử lại.");
  }
}

export async function resendVerification(email: string) {
  const payload = await post("/api/auth/resend-verification", { email });

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("sent" in payload) ||
    payload.sent !== true
  ) {
    throw invalidResponse("Phản hồi gửi email không hợp lệ. Vui lòng thử lại.");
  }
}

function invalidResponse(message: string) {
  return new RegistrationRequestError(message, "INVALID_RESPONSE", 502);
}

import { getClientErrorDetails } from "@/lib/auth/client-error";
import { parseCurrentUser, type CurrentUser } from "@/lib/auth/contracts";

export class GoogleLoginRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 0,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "GoogleLoginRequestError";
  }
}

export async function loginWithGoogle(idToken: string): Promise<CurrentUser> {
  let response: Response;

  try {
    response = await fetch("/api/auth/google", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  } catch {
    throw new GoogleLoginRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const error = getClientErrorDetails(
      response,
      payload,
      "GOOGLE_LOGIN_FAILED",
      "Không thể đăng nhập bằng Google. Vui lòng thử lại.",
    );

    throw new GoogleLoginRequestError(
      error.message,
      error.code,
      error.status,
      error.retryAfterSeconds,
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("authenticated" in payload) ||
    payload.authenticated !== true ||
    !("user" in payload)
  ) {
    throw invalidResponse();
  }

  const user = parseCurrentUser(payload.user);

  if (!user) {
    throw invalidResponse();
  }

  return user;
}

function invalidResponse() {
  return new GoogleLoginRequestError(
    "Phản hồi đăng nhập Google không hợp lệ.",
    "INVALID_RESPONSE",
    502,
  );
}

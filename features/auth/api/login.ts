import { parseCurrentUser, type CurrentUser } from "@/lib/auth/contracts";
import { getClientErrorDetails } from "@/lib/auth/client-error";

export type LoginInput = {
  login: string;
  password: string;
};

export class LoginRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 0,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "LoginRequestError";
  }
}

export async function login(input: LoginInput): Promise<CurrentUser> {
  let response: Response;

  try {
    response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(input),
    });
  } catch {
    throw new LoginRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
    );
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const error = getClientErrorDetails(
      response,
      payload,
      "LOGIN_FAILED",
      "Không thể đăng nhập. Vui lòng thử lại.",
    );

    throw new LoginRequestError(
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
    throw invalidResponse("Phản hồi đăng nhập không hợp lệ. Vui lòng thử lại.");
  }

  const user = parseCurrentUser(payload.user);

  if (!user) {
    throw invalidResponse("Phản hồi tài khoản không hợp lệ. Vui lòng thử lại.");
  }

  return user;
}

function invalidResponse(message: string) {
  return new LoginRequestError(message, "INVALID_RESPONSE", 502);
}

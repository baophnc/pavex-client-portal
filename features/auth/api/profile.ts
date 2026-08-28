import { getClientErrorDetails } from "@/lib/auth/client-error";
import {
  parseCurrentUser,
  type CurrentUser,
  type CustomerProfileInput,
} from "@/lib/auth/contracts";

export class ProfileRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status = 0,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "ProfileRequestError";
  }
}

async function request(path: string, init?: RequestInit) {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: {
        "content-type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ProfileRequestError(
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
      "Không thể xử lý hồ sơ. Vui lòng thử lại.",
    );

    throw new ProfileRequestError(
      error.message,
      error.code,
      error.status,
      error.retryAfterSeconds,
    );
  }

  return payload;
}

export async function getCurrentCustomer(): Promise<CurrentUser> {
  const payload = await request("/api/auth/me");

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

export async function completeCustomerProfile(input: CustomerProfileInput) {
  const payload = await request("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("updated" in payload) ||
    payload.updated !== true
  ) {
    throw new ProfileRequestError(
      "Phản hồi cập nhật hồ sơ không hợp lệ. Vui lòng thử lại.",
      "INVALID_RESPONSE",
      502,
    );
  }
}

export async function updateCustomerProfile(input: CustomerProfileInput) {
  await completeCustomerProfile(input);
  return getCurrentCustomer();
}

function invalidResponse() {
  return new ProfileRequestError(
    "Phản hồi tài khoản không hợp lệ. Vui lòng thử lại.",
    "INVALID_RESPONSE",
    502,
  );
}

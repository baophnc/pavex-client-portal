import {
  parseAccountContext,
  type AccountContext,
} from "@/lib/account/contracts";
import { getClientErrorDetails } from "@/lib/auth/client-error";

export class AccountRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "AccountRequestError";
  }
}

export async function getAccount(signal?: AbortSignal): Promise<AccountContext> {
  let response: Response;

  try {
    response = await fetch("/api/auth/me", {
      credentials: "same-origin",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new AccountRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const error = getClientErrorDetails(
      response,
      payload,
      "REQUEST_FAILED",
      "Không thể tải thông tin tài khoản.",
    );

    throw new AccountRequestError(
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
    !("account" in payload)
  ) {
    throw invalidResponse();
  }

  const account = parseAccountContext(payload.account);

  if (!account) {
    throw invalidResponse();
  }

  return account;
}

function invalidResponse() {
  return new AccountRequestError(
    "Phản hồi tài khoản không hợp lệ. Vui lòng thử lại.",
    "INVALID_RESPONSE",
    502,
  );
}

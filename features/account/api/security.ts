import { getClientErrorDetails } from "@/lib/auth/client-error";

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export type AccountSessionItem = {
  sessionId: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: string;
};

export class SecurityRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
    public readonly retryAfterSeconds: number | null = null,
  ) {
    super(message);
    this.name = "SecurityRequestError";
  }
}

async function readPayload(response: Response) {
  return (await response.json().catch(() => null)) as unknown;
}

function toRequestError(
  response: Response,
  payload: unknown,
  fallbackMessage: string,
) {
  const error = getClientErrorDetails(
    response,
    payload,
    "REQUEST_FAILED",
    fallbackMessage,
  );

  return new SecurityRequestError(
    error.message,
    error.code,
    error.status,
    error.retryAfterSeconds,
  );
}

export async function changeAccountPassword(input: ChangePasswordInput) {
  let response: Response;

  try {
    response = await fetch("/api/auth/change-password", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(input),
    });
  } catch {
    throw new SecurityRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = await readPayload(response);

  if (!response.ok) {
    throw toRequestError(
      response,
      payload,
      "Không thể đổi mật khẩu. Vui lòng thử lại.",
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("changed" in payload) ||
    payload.changed !== true ||
    !("reauthenticationRequired" in payload) ||
    payload.reauthenticationRequired !== true
  ) {
    throw new SecurityRequestError(
      "Phản hồi đổi mật khẩu không hợp lệ. Vui lòng thử lại.",
      "INVALID_RESPONSE",
      502,
    );
  }
}

export async function getAccountSessions(
  signal?: AbortSignal,
): Promise<AccountSessionItem[]> {
  let response: Response;

  try {
    response = await fetch("/api/auth/sessions", {
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new SecurityRequestError(
      "Không thể tải danh sách thiết bị. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = await readPayload(response);

  if (!response.ok) {
    throw toRequestError(
      response,
      payload,
      "Không thể tải danh sách phiên đăng nhập.",
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("sessions" in payload) ||
    !Array.isArray(payload.sessions)
  ) {
    throw new SecurityRequestError(
      "Phản hồi danh sách phiên đăng nhập không hợp lệ.",
      "INVALID_RESPONSE",
      502,
    );
  }

  const sessions: AccountSessionItem[] = [];

  for (const item of payload.sessions) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("sessionId" in item) ||
      typeof item.sessionId !== "string" ||
      !("ipAddress" in item) ||
      (typeof item.ipAddress !== "string" && item.ipAddress !== null) ||
      !("userAgent" in item) ||
      (typeof item.userAgent !== "string" && item.userAgent !== null) ||
      !("expiresAt" in item) ||
      typeof item.expiresAt !== "string" ||
      !Number.isFinite(Date.parse(item.expiresAt))
    ) {
      throw new SecurityRequestError(
        "Phản hồi danh sách phiên đăng nhập không hợp lệ.",
        "INVALID_RESPONSE",
        502,
      );
    }

    sessions.push({
      sessionId: item.sessionId,
      ipAddress: item.ipAddress,
      userAgent: item.userAgent,
      expiresAt: item.expiresAt,
    });
  }

  return sessions;
}

export async function revokeAccountSession(sessionId: string) {
  let response: Response;

  try {
    response = await fetch(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
  } catch {
    throw new SecurityRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  if (!response.ok) {
    const payload = await readPayload(response);
    throw toRequestError(
      response,
      payload,
      "Không thể thu hồi phiên đăng nhập này.",
    );
  }
}

export async function logoutAllAccountSessions() {
  let response: Response;

  try {
    response = await fetch("/api/auth/logout-all", {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {
    throw new SecurityRequestError(
      "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      "NETWORK_ERROR",
      0,
    );
  }

  const payload = await readPayload(response);

  if (!response.ok) {
    throw toRequestError(
      response,
      payload,
      "Không thể đăng xuất các thiết bị. Vui lòng thử lại.",
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("loggedOut" in payload) ||
    payload.loggedOut !== true
  ) {
    throw new SecurityRequestError(
      "Phản hồi đăng xuất không hợp lệ. Vui lòng thử lại.",
      "INVALID_RESPONSE",
      502,
    );
  }
}

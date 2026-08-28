import { ApiClientError, apiFetch } from "@/lib/api/client";
import {
  parseCurrentUser,
  parseRegisterResult,
  parseTokens,
  type AuthTokens,
  type CurrentUser,
  type LoginInput,
  type RegisterResult,
} from "./contracts";

export type BackendResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; retryAfter: string | null };

async function json(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "Backend returned invalid JSON.",
      { cause },
    );
  }
}
function failed(response: Response): BackendResult<never> {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

export async function login(
  input: LoginInput,
): Promise<BackendResult<AuthTokens>> {
  const response = await apiFetch("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!response.ok) return failed(response);
  const data = parseTokens(await json(response));
  if (!data)
    throw new ApiClientError(
      "invalid-response",
      "Invalid login response contract.",
    );
  return { ok: true, data };
}
export async function register(
  input: LoginInput,
): Promise<BackendResult<RegisterResult>> {
  const response = await apiFetch("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!response.ok) return failed(response);
  const data = parseRegisterResult(await json(response));
  if (!data)
    throw new ApiClientError(
      "invalid-response",
      "Invalid register response contract.",
    );
  return { ok: true, data };
}
export async function refresh(
  refreshToken: string,
): Promise<BackendResult<AuthTokens>> {
  const response = await apiFetch("/api/v1/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) return failed(response);
  const data = parseTokens(await json(response));
  if (!data)
    throw new ApiClientError(
      "invalid-response",
      "Invalid refresh response contract.",
    );
  return { ok: true, data };
}
export async function currentUser(
  accessToken: string,
): Promise<BackendResult<CurrentUser>> {
  const response = await apiFetch("/api/v1/auth/me", {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) return failed(response);
  const data = parseCurrentUser(await json(response));
  if (!data)
    throw new ApiClientError(
      "invalid-response",
      "Invalid current user response contract.",
    );
  return { ok: true, data };
}
export async function logout(refreshToken: string) {
  const response = await apiFetch("/api/v1/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
  return response.ok || response.status === 401;
}

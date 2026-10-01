import "server-only";

import { ApiClientError, apiFetch } from "@/lib/api/client";

import {
  type AcceptInviteInput,
  type AuthTokens,
  type ChangePasswordInput,
  type CustomerProfileInput,
  type CurrentUser,
  type LoginCredentials,
  type RegistrationInput,
  type RegistrationResult,
  type ResetPasswordInput,
  type SessionListItem,
  parseAuthTokens,
  parseCurrentUser,
  parseRegistrationResult,
  parseSessionList,
} from "./contracts";

export type BackendFailure = {
  ok: false;
  status: number;
  retryAfter: string | null;
  upstreamCode?: string;
  upstreamMessage?: string;
};

export type BackendResult<T> =
  | {
      ok: true;
      data: T;
    }
  | BackendFailure;

async function readJson(response: Response) {
  try {
    return (await response.json()) as unknown;
  } catch (cause) {
    throw new ApiClientError(
      "invalid-response",
      "The Kotlin API Gateway returned invalid JSON.",
      { cause },
    );
  }
}

function failureFrom(response: Response): BackendFailure {
  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
  };
}

async function googleFailureFrom(response: Response): Promise<BackendFailure> {
  const payload = (await response.json().catch(() => null)) as unknown;
  let upstreamCode: string | undefined;
  let upstreamMessage: string | undefined;

  if (typeof payload === "object" && payload !== null && "error" in payload) {
    const error = (payload as { error?: unknown }).error;

    if (typeof error === "object" && error !== null) {
      const candidate = error as { code?: unknown; message?: unknown };
      upstreamCode =
        typeof candidate.code === "string" ? candidate.code : undefined;
      upstreamMessage =
        typeof candidate.message === "string" ? candidate.message : undefined;
    }
  }

  return {
    ok: false,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
    upstreamCode,
    upstreamMessage,
  };
}

export async function loginWithPassword(
  credentials: LoginCredentials,
): Promise<BackendResult<AuthTokens>> {
  const response = await apiFetch("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: credentials.login.trim().toLowerCase(),
      password: credentials.password,
    }),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const tokens = parseAuthTokens(await readJson(response));

  if (!tokens) {
    throw new ApiClientError(
      "invalid-response",
      "The login response did not contain valid tokens.",
    );
  }

  return { ok: true, data: tokens };
}

export async function loginWithGoogle(
  idToken: string,
): Promise<BackendResult<AuthTokens>> {
  const response = await apiFetch("/api/v1/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });

  if (!response.ok) {
    return googleFailureFrom(response);
  }

  const tokens = parseAuthTokens(await readJson(response));

  if (!tokens) {
    throw new ApiClientError(
      "invalid-response",
      "The Google login response did not contain valid tokens.",
    );
  }

  return { ok: true, data: tokens };
}

export async function refreshAuthTokens(
  refreshToken: string,
): Promise<BackendResult<AuthTokens>> {
  const response = await apiFetch("/api/v1/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const tokens = parseAuthTokens(await readJson(response));

  if (!tokens) {
    throw new ApiClientError(
      "invalid-response",
      "The refresh response did not contain valid tokens.",
    );
  }

  return { ok: true, data: tokens };
}

export async function revokeRefreshToken(refreshToken: string) {
  const response = await apiFetch("/api/v1/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });

  return response.ok || response.status === 401;
}

export async function getCurrentUser(
  accessToken: string,
): Promise<BackendResult<CurrentUser>> {
  const response = await apiFetch("/api/v1/auth/me", {
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const user = parseCurrentUser(await readJson(response));

  if (!user) {
    throw new ApiClientError(
      "invalid-response",
      "The current-user response did not match the expected contract.",
    );
  }

  return { ok: true, data: user };
}

export async function registerCustomer(
  input: RegistrationInput,
): Promise<BackendResult<RegistrationResult>> {
  const response = await apiFetch("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const result = parseRegistrationResult(await readJson(response));

  if (!result) {
    throw new ApiClientError(
      "invalid-response",
      "The registration response did not match the expected contract.",
    );
  }

  return { ok: true, data: result };
}

export async function verifyCustomerEmail(
  token: string,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

export async function resendCustomerVerification(
  email: string,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

export async function requestCustomerPasswordReset(
  email: string,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

export async function resetCustomerPassword(
  input: ResetPasswordInput,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

export async function acceptInvitation(
  input: AcceptInviteInput,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/accept-invite", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

export async function updateCustomerProfile(
  accessToken: string,
  input: CustomerProfileInput,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/me/profile", {
    method: "PATCH",
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      ...input,
      gender: input.gender.toUpperCase(),
    }),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

/** Replaces the signed-in user's profile photo (stored by the backend in MinIO). */
export async function uploadAvatar(
  accessToken: string,
  file: File,
): Promise<BackendResult<CurrentUser>> {
  const body = new FormData();
  body.append("file", file, file.name);
  const response = await apiFetch("/api/v1/auth/me/avatar", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
    body,
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const user = parseCurrentUser(await readJson(response));
  if (!user) {
    throw new ApiClientError(
      "invalid-response",
      "The current-user response did not match the expected contract.",
    );
  }
  return { ok: true, data: user };
}

export async function changePassword(
  accessToken: string,
  input: ChangePasswordInput,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/change-password", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}
export async function getActiveSessions(
  accessToken: string,
): Promise<BackendResult<SessionListItem[]>> {
  const response = await apiFetch("/api/v1/auth/sessions", {
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  const sessions = parseSessionList(await readJson(response));

  if (!sessions) {
    throw new ApiClientError(
      "invalid-response",
      "The sessions response did not match the expected contract.",
    );
  }

  return { ok: true, data: sessions };
}

export async function revokeActiveSession(
  accessToken: string,
  sessionId: string,
): Promise<BackendResult<null>> {
  const response = await apiFetch(`/api/v1/auth/sessions/${sessionId}`, {
    method: "DELETE",
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

export async function logoutAllSessions(
  accessToken: string,
): Promise<BackendResult<null>> {
  const response = await apiFetch("/api/v1/auth/logout-all", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return failureFrom(response);
  }

  return { ok: true, data: null };
}

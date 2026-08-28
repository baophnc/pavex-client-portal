export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
};
export type CurrentUser = {
  userId: string;
  email: string;
  status: string;
  profileStatus: string;
  emailVerified: boolean;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  gender: string;
  dateOfBirth: string | null;
  avatarUrl: string | null;
  roles: string[];
  permissions: string[];
};
export type RegisterResult = {
  id: string;
  email: string;
  status: string;
  emailVerified: boolean;
  emailVerificationRequired: boolean;
  createdAt: string;
};
export type LoginInput = { email: string; password: string };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function nullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}
function strings(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

export function parseLoginInput(value: unknown): LoginInput | null {
  if (
    !record(value) ||
    typeof value.email !== "string" ||
    typeof value.password !== "string"
  )
    return null;
  const email = value.email.trim().toLowerCase();
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 255 ||
    value.password.length < 1 ||
    value.password.length > 128
  )
    return null;
  return { email, password: value.password };
}

export function parseRegisterInput(value: unknown): LoginInput | null {
  const input = parseLoginInput(value);
  return input && input.password.length >= 8 ? input : null;
}

export function parseTokens(value: unknown): AuthTokens | null {
  if (
    !record(value) ||
    typeof value.accessToken !== "string" ||
    typeof value.refreshToken !== "string" ||
    typeof value.expiresIn !== "number" ||
    value.accessToken.length === 0 ||
    value.refreshToken.length === 0
  )
    return null;
  return {
    accessToken: value.accessToken,
    refreshToken: value.refreshToken,
    tokenType: typeof value.tokenType === "string" ? value.tokenType : "Bearer",
    expiresIn: value.expiresIn,
  };
}

export function parseCurrentUser(value: unknown): CurrentUser | null {
  if (
    !record(value) ||
    typeof value.userId !== "string" ||
    typeof value.email !== "string" ||
    typeof value.status !== "string" ||
    typeof value.profileStatus !== "string" ||
    typeof value.emailVerified !== "boolean" ||
    !nullableString(value.firstName) ||
    !nullableString(value.lastName) ||
    !nullableString(value.displayName) ||
    typeof value.gender !== "string" ||
    !nullableString(value.dateOfBirth) ||
    !nullableString(value.avatarUrl) ||
    !strings(value.roles) ||
    !strings(value.permissions)
  )
    return null;
  return {
    userId: value.userId,
    email: value.email,
    status: value.status,
    profileStatus: value.profileStatus,
    emailVerified: value.emailVerified,
    firstName: value.firstName,
    lastName: value.lastName,
    displayName: value.displayName,
    gender: value.gender,
    dateOfBirth: value.dateOfBirth,
    avatarUrl: value.avatarUrl,
    roles: [...new Set(value.roles)],
    permissions: [...new Set(value.permissions)],
  };
}

export function parseRegisterResult(value: unknown): RegisterResult | null {
  if (
    !record(value) ||
    typeof value.id !== "string" ||
    typeof value.email !== "string" ||
    typeof value.status !== "string" ||
    typeof value.emailVerified !== "boolean" ||
    typeof value.emailVerificationRequired !== "boolean" ||
    typeof value.createdAt !== "string"
  )
    return null;
  return {
    id: value.id,
    email: value.email,
    status: value.status,
    emailVerified: value.emailVerified,
    emailVerificationRequired: value.emailVerificationRequired,
    createdAt: value.createdAt,
  };
}

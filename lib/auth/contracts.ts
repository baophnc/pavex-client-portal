import { meetsPasswordPolicy } from "./password-policy";

export type LoginCredentials = {
  login: string;
  password: string;
};

export type RegistrationInput = {
  email: string;
  password: string;
};

export type ResetPasswordInput = {
  token: string;
  newPassword: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export type AcceptInviteInput = {
  token: string;
  password: string;
};

export type SessionListItem = {
  sessionId: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: string;
};

export type RegistrationResult = {
  userId: string;
  emailVerificationRequired: boolean;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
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
  roleCodes: string[];
  permissionCodes: string[];
};

export type CustomerProfileInput = {
  firstName: string;
  lastName: string;
  displayName: string | null;
  gender: "Male" | "Female" | "Other";
  dateOfBirth: string;
  avatarUrl: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === "string" || value === null;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string" && item.length > 0)
  );
}

export function parseAuthTokens(value: unknown): AuthTokens | null {
  if (
    !isRecord(value) ||
    typeof value.accessToken !== "string" ||
    value.accessToken.length === 0 ||
    typeof value.refreshToken !== "string" ||
    value.refreshToken.length === 0
  ) {
    return null;
  }

  return {
    accessToken: value.accessToken,
    refreshToken: value.refreshToken,
  };
}

export function parseCurrentUser(value: unknown): CurrentUser | null {
  if (!isRecord(value)) {
    return null;
  }

  const roleCodes = isStringArray(value.roles)
    ? value.roles
    : isStringArray(value.roleCodes)
      ? value.roleCodes
      : null;
  const permissionCodes = isStringArray(value.permissions)
    ? value.permissions
    : isStringArray(value.permissionCodes)
      ? value.permissionCodes
      : null;

  if (
    typeof value.userId !== "string" ||
    typeof value.email !== "string" ||
    typeof value.status !== "string" ||
    typeof value.profileStatus !== "string" ||
    typeof value.emailVerified !== "boolean" ||
    !isNullableString(value.firstName) ||
    !isNullableString(value.lastName) ||
    !isNullableString(value.displayName) ||
    typeof value.gender !== "string" ||
    !isNullableString(value.dateOfBirth) ||
    !isNullableString(value.avatarUrl) ||
    !roleCodes ||
    !permissionCodes
  ) {
    return null;
  }

  const status = value.status === "ACTIVE"
    ? "Active"
    : value.status === "SUSPENDED"
      ? "Suspended"
      : value.status === "DISABLED"
        ? "Disabled"
        : value.status;
  const profileStatus = value.profileStatus === "COMPLETED"
    ? "Completed"
    : value.profileStatus === "INCOMPLETE"
      ? "Incomplete"
      : value.profileStatus;

  return {
    userId: value.userId,
    email: value.email,
    status,
    profileStatus,
    emailVerified: value.emailVerified,
    firstName: value.firstName,
    lastName: value.lastName,
    displayName: value.displayName,
    gender:
      value.gender === "MALE"
        ? "Male"
        : value.gender === "FEMALE"
          ? "Female"
          : value.gender === "OTHER"
            ? "Other"
            : "Unspecified",
    dateOfBirth: value.dateOfBirth,
    avatarUrl: value.avatarUrl,
    roleCodes: [...new Set(roleCodes)],
    permissionCodes: [...new Set(permissionCodes)],
  };
}

export function parseLoginCredentials(value: unknown): LoginCredentials | null {
  if (
    !isRecord(value) ||
    typeof value.login !== "string" ||
    value.login.trim().length === 0 ||
    value.login.length > 320 ||
    typeof value.password !== "string" ||
    value.password.length === 0 ||
    value.password.length > 256
  ) {
    return null;
  }

  return {
    login: value.login.trim(),
    password: value.password,
  };
}

export function parseGoogleIdToken(value: unknown) {
  if (
    !isRecord(value) ||
    typeof value.idToken !== "string" ||
    value.idToken.length < 100 ||
    value.idToken.length > 10_000
  ) {
    return null;
  }

  return value.idToken;
}

export function parseRegistrationInput(value: unknown): RegistrationInput | null {
  if (
    !isRecord(value) ||
    typeof value.email !== "string" ||
    value.email.length > 320 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim()) ||
    typeof value.password !== "string" ||
    value.password.length > 256 ||
    !meetsPasswordPolicy(value.password)
  ) {
    return null;
  }

  return {
    email: value.email.trim().toLowerCase(),
    password: value.password,
  };
}

export function parseRegistrationResult(value: unknown): RegistrationResult | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.emailVerificationRequired !== "boolean"
  ) {
    return null;
  }

  return {
    userId: value.id,
    emailVerificationRequired: value.emailVerificationRequired,
  };
}

export function parseVerificationToken(value: unknown) {
  if (
    !isRecord(value) ||
    typeof value.token !== "string" ||
    value.token.trim().length === 0 ||
    value.token.length > 512
  ) {
    return null;
  }

  return value.token.trim();
}

export function parseVerificationEmail(value: unknown) {
  if (
    !isRecord(value) ||
    typeof value.email !== "string" ||
    value.email.length > 320 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())
  ) {
    return null;
  }

  return value.email.trim().toLowerCase();
}

export function isSessionId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function parseSessionList(value: unknown): SessionListItem[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const sessions: SessionListItem[] = [];

  for (const item of value) {
    if (
      !isRecord(item) ||
      typeof item.sessionId !== "string" ||
      !isSessionId(item.sessionId) ||
      !isNullableString(item.ipAddress) ||
      !isNullableString(item.userAgent) ||
      typeof item.expiresAt !== "string" ||
      !Number.isFinite(Date.parse(item.expiresAt))
    ) {
      return null;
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

export function parseChangePasswordInput(
  value: unknown,
): ChangePasswordInput | null {
  if (
    !isRecord(value) ||
    typeof value.currentPassword !== "string" ||
    value.currentPassword.length === 0 ||
    value.currentPassword.length > 256 ||
    typeof value.newPassword !== "string" ||
    value.newPassword.length > 256 ||
    !meetsPasswordPolicy(value.newPassword)
  ) {
    return null;
  }

  return {
    currentPassword: value.currentPassword,
    newPassword: value.newPassword,
  };
}

export function parseAcceptInviteInput(
  value: unknown,
): AcceptInviteInput | null {
  if (
    !isRecord(value) ||
    typeof value.token !== "string" ||
    value.token.trim().length === 0 ||
    value.token.length > 512 ||
    typeof value.password !== "string" ||
    value.password.length > 256 ||
    !meetsPasswordPolicy(value.password)
  ) {
    return null;
  }

  return {
    token: value.token.trim(),
    password: value.password,
  };
}

export function parseResetPasswordInput(
  value: unknown,
): ResetPasswordInput | null {
  if (
    !isRecord(value) ||
    typeof value.token !== "string" ||
    value.token.trim().length === 0 ||
    value.token.length > 512 ||
    typeof value.newPassword !== "string" ||
    value.newPassword.length > 256 ||
    !meetsPasswordPolicy(value.newPassword)
  ) {
    return null;
  }

  return {
    token: value.token.trim(),
    newPassword: value.newPassword,
  };
}

function isValidDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date <= new Date()
  );
}

export function parseCustomerProfileInput(
  value: unknown,
): CustomerProfileInput | null {
  if (!isRecord(value)) {
    return null;
  }

  const firstName =
    typeof value.firstName === "string" ? value.firstName.trim() : "";
  const lastName =
    typeof value.lastName === "string" ? value.lastName.trim() : "";
  const displayName =
    typeof value.displayName === "string" && value.displayName.trim()
      ? value.displayName.trim()
      : null;
  const avatarUrl =
    typeof value.avatarUrl === "string" && value.avatarUrl.trim()
      ? value.avatarUrl.trim()
      : null;

  if (
    firstName.length === 0 ||
    firstName.length > 100 ||
    lastName.length === 0 ||
    lastName.length > 100 ||
    (displayName !== null && displayName.length > 200) ||
    (value.gender !== "Male" &&
      value.gender !== "Female" &&
      value.gender !== "Other") ||
    typeof value.dateOfBirth !== "string" ||
    !isValidDateOnly(value.dateOfBirth) ||
    (avatarUrl !== null &&
      (avatarUrl.length > 2048 ||
        !URL.canParse(avatarUrl) ||
        !["http:", "https:"].includes(new URL(avatarUrl).protocol)))
  ) {
    return null;
  }

  return {
    firstName,
    lastName,
    displayName,
    gender: value.gender,
    dateOfBirth: value.dateOfBirth,
    avatarUrl,
  };
}

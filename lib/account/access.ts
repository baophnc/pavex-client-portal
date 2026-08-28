import type { CurrentUser } from "@/lib/auth/contracts";

export const webRoles = ["CUSTOMER", "MERCHANT", "ADMIN"] as const;

export type WebRole = (typeof webRoles)[number];

export function isWebRole(value: string): value is WebRole {
  return webRoles.includes(value as WebRole);
}

export function getWebRoles(roleCodes: readonly string[]): WebRole[] {
  return roleCodes.filter(isWebRole);
}

export function canUseCustomerWeb(
  user: Pick<CurrentUser, "roleCodes">,
): boolean {
  return getWebRoles(user.roleCodes).length > 0;
}

export function getPrimaryWebRole(
  roles: readonly WebRole[],
): WebRole | null {
  if (roles.includes("MERCHANT")) {
    return "MERCHANT";
  }

  if (roles.includes("CUSTOMER")) {
    return "CUSTOMER";
  }

  if (roles.includes("ADMIN")) {
    return "ADMIN";
  }

  return null;
}

export function hasWebRole(
  user: Pick<CurrentUser, "roleCodes">,
  role: WebRole,
): boolean {
  return user.roleCodes.includes(role);
}

export function hasPermission(
  user: Pick<CurrentUser, "permissionCodes">,
  permissionCode: string,
): boolean {
  return user.permissionCodes.includes(permissionCode);
}

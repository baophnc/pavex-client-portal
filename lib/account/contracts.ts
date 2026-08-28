import {
  getPrimaryWebRole,
  type WebRole,
  webRoles,
} from "@/lib/account/access";
import { parseCurrentUser, type CurrentUser } from "@/lib/auth/contracts";
import type { MerchantStatus } from "@/lib/merchants/contracts";

export type MerchantAccountSummary = {
  id: string;
  businessName: string;
  status: MerchantStatus;
};

export type AccountCapabilities = {
  canApplyForMerchant: boolean;
  canManageMerchantProfile: boolean;
  canManageShipments: boolean;
};

export type AccountContext = {
  user: CurrentUser;
  roles: WebRole[];
  primaryRole: WebRole | null;
  merchant: MerchantAccountSummary | null;
  capabilities: AccountCapabilities;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMerchantStatus(value: unknown): value is MerchantStatus {
  return (
    value === "PendingVerification" ||
    value === "Active" ||
    value === "Suspended" ||
    value === "Rejected"
  );
}

function isWebRole(value: unknown): value is WebRole {
  return typeof value === "string" && webRoles.includes(value as WebRole);
}

function parseMerchantSummary(value: unknown): MerchantAccountSummary | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.businessName !== "string" ||
    !isMerchantStatus(value.status)
  ) {
    return null;
  }

  return {
    id: value.id,
    businessName: value.businessName,
    status: value.status,
  };
}

export function parseAccountContext(value: unknown): AccountContext | null {
  if (
    !isRecord(value) ||
    !Array.isArray(value.roles) ||
    !value.roles.every(isWebRole) ||
    !(value.primaryRole === null || isWebRole(value.primaryRole)) ||
    !isRecord(value.capabilities) ||
    typeof value.capabilities.canApplyForMerchant !== "boolean" ||
    typeof value.capabilities.canManageMerchantProfile !== "boolean" ||
    typeof value.capabilities.canManageShipments !== "boolean"
  ) {
    return null;
  }

  const user = parseCurrentUser(value.user);
  const merchant = value.merchant === null
    ? null
    : parseMerchantSummary(value.merchant);

  if (!user || (value.merchant !== null && !merchant)) {
    return null;
  }

  const roles = value.roles as WebRole[];
  const expectedPrimaryRole = getPrimaryWebRole(roles);

  if (value.primaryRole !== expectedPrimaryRole) {
    return null;
  }

  return {
    user,
    roles,
    primaryRole: expectedPrimaryRole,
    merchant,
    capabilities: {
      canApplyForMerchant: value.capabilities.canApplyForMerchant,
      canManageMerchantProfile: value.capabilities.canManageMerchantProfile,
      canManageShipments: value.capabilities.canManageShipments,
    },
  };
}

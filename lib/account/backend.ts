import "server-only";

import { getPrimaryWebRole, getWebRoles } from "@/lib/account/access";
import type { AccountContext } from "@/lib/account/contracts";
import { getCurrentUser, type BackendResult } from "@/lib/auth/backend";
import { getMerchantProfile } from "@/lib/merchants/backend";

export async function getAccountContext(
  accessToken: string,
): Promise<BackendResult<AccountContext>> {
  const userResult = await getCurrentUser(accessToken);

  if (!userResult.ok) {
    return userResult;
  }

  const roles = getWebRoles(userResult.data.roleCodes);
  const primaryRole = getPrimaryWebRole(roles);
  const hasCustomerExperience = roles.includes("CUSTOMER");
  const hasMerchantExperience = roles.includes("MERCHANT");

  if (!hasCustomerExperience && !hasMerchantExperience) {
    return {
      ok: true,
      data: {
        user: userResult.data,
        roles,
        primaryRole,
        merchant: null,
        capabilities: {
          canApplyForMerchant: false,
          canManageMerchantProfile: false,
          canManageShipments: false,
        },
      },
    };
  }

  const merchantResult = await getMerchantProfile(accessToken);

  if (!merchantResult.ok && merchantResult.status !== 404) {
    return merchantResult;
  }

  const merchant = merchantResult.ok
    ? {
        id: merchantResult.data.id,
        businessName: merchantResult.data.businessName,
        status: merchantResult.data.status,
      }
    : null;
  const profileIsCompleted = userResult.data.profileStatus === "Completed";
  const accountIsReady =
    userResult.data.emailVerified && profileIsCompleted;

  return {
    ok: true,
    data: {
      user: userResult.data,
      roles,
      primaryRole,
      merchant,
      capabilities: {
        canApplyForMerchant:
          hasCustomerExperience &&
          accountIsReady &&
          merchant === null,
        canManageMerchantProfile:
          (hasCustomerExperience || hasMerchantExperience) &&
          accountIsReady,
        canManageShipments:
          hasMerchantExperience &&
          accountIsReady &&
          merchant?.status === "Active",
      },
    },
  };
}

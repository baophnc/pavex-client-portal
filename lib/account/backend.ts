import "server-only";

import { getPrimaryWebRole, getWebRoles } from "@/lib/account/access";
import type { AccountContext } from "@/lib/account/contracts";
import { getCurrentUser, type BackendResult } from "@/lib/auth/backend";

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

  const profileIsCompleted = userResult.data.profileStatus === "Completed";

  return {
    ok: true,
    data: {
      user: userResult.data,
      roles,
      primaryRole,
      merchant: null,
      capabilities: {
        canApplyForMerchant:
          hasCustomerExperience &&
          userResult.data.emailVerified &&
          profileIsCompleted,
        canManageMerchantProfile:
          (hasCustomerExperience || hasMerchantExperience) &&
          userResult.data.emailVerified &&
          profileIsCompleted,
        canManageShipments: false,
      },
    },
  };
}

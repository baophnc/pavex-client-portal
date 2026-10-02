"use client";

import {
  CreditCardIcon,
  LayoutDashboardIcon,
  MapPinnedIcon,
  ScaleIcon,
  ShieldCheckIcon,
  StoreIcon,
  UserRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAccountSession } from "@/features/account/components/account-provider";
import { cn } from "@/lib/utils";

const personalItems = [
  {
    href: "/account/profile",
    label: "Hồ sơ cá nhân",
    icon: UserRoundIcon,
  },
  {
    href: "/account/security",
    label: "Bảo mật",
    icon: ShieldCheckIcon,
  },
] as const;

const commerceItems = [
  {
    href: "/account/addresses",
    label: "Sổ địa chỉ",
    icon: MapPinnedIcon,
  },
  {
    href: "/merchant/onboarding",
    label: "Shop của tôi",
    icon: StoreIcon,
  },
] as const;

export function AccountNavigation() {
  const pathname = usePathname();
  const { account } = useAccountSession();
  const canUseCommerceFeatures =
    account?.roles.some((role) => role === "CUSTOMER" || role === "MERCHANT") ??
    false;
  const canReadBilling =
    account?.user.permissionCodes.includes("billing.invoices.read-own") ?? false;
  const isVerifiedShop =
    account?.merchant?.status === "Active" &&
    (account.capabilities.canManageShipments ?? false);
  const navigationItems = [
    ...(isVerifiedShop
      ? [{ href: "/shop", label: "Tổng quan shop", icon: LayoutDashboardIcon }]
      : []),
    ...personalItems,
    ...(canUseCommerceFeatures
      ? commerceItems.map((item) =>
          item.href === "/merchant/onboarding" &&
          account?.merchant?.status === "Active"
            ? { ...item, label: "Hồ sơ shop" }
            : item,
        )
      : []),
    ...(canReadBilling
      ? [
          { href: "/account/settlements", label: "Đối soát", icon: ScaleIcon },
          { href: "/account/billing", label: "Hóa đơn", icon: CreditCardIcon },
        ]
      : []),
  ];

  return (
    <div className="relative my-7 sm:my-8">
      <nav
        aria-label="Điều hướng tài khoản"
        className="no-scrollbar flex snap-x gap-1.5 overflow-x-auto rounded-2xl border border-border/70 bg-card/85 p-1.5 shadow-[0_1rem_3rem_-2rem_color-mix(in_oklch,var(--foreground)_28%,transparent)] backdrop-blur-xl sm:w-fit"
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 snap-start items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-bold text-muted-foreground outline-none transition-[background-color,color,box-shadow,transform] hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 active:translate-y-px sm:px-4",
                isActive &&
                  "bg-primary text-primary-foreground shadow-sm hover:bg-primary hover:text-primary-foreground",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

import {
  CreditCardIcon,
  LayoutDashboardIcon,
  MapPinnedIcon,
  PackageOpenIcon,
  PackagePlusIcon,
  ScaleIcon,
  StoreIcon,
} from "lucide-react";

/** The "Kênh bán hàng" menu: everything a verified shop works with, in one place. */
export const shopChannelLinks = [
  { href: "/shop", label: "Tổng quan shop", icon: LayoutDashboardIcon },
  { href: "/shipments/new", label: "Tạo vận đơn", icon: PackagePlusIcon },
  { href: "/shipments", label: "Đơn hàng của shop", icon: PackageOpenIcon },
  { href: "/account/addresses", label: "Điểm lấy hàng", icon: MapPinnedIcon },
  { href: "/account/settlements", label: "Đối soát", icon: ScaleIcon },
  { href: "/account/billing", label: "Hoá đơn", icon: CreditCardIcon },
  { href: "/merchant/onboarding", label: "Hồ sơ shop", icon: StoreIcon },
] as const;

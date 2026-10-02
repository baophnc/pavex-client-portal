"use client";

import {
  ArrowRightIcon,
  BellIcon,
  ChevronDownIcon,
  CircleHelpIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MapPinnedIcon,
  MenuIcon,
  PackageSearchIcon,
  StoreIcon,
  UserRoundIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccountSession } from "@/features/account/components/account-provider";
import { shopChannelLinks } from "@/features/shop/channel-links";
import { VerifiedShopBadge } from "@/features/shop/components/verified-badge";
import { logout } from "@/features/auth/api/logout";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import type { AccountContext } from "@/lib/account/contracts";
import type { CurrentUser } from "@/lib/auth/contracts";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { getPrimaryNavigation, type NavigationItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

import { BrandMark } from "./brand-mark";
import { Container } from "./container";
import { ThemeSwitcher } from "./theme-switcher";

function matchesPath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function isNavigationItemActive(pathname: string, item: NavigationItem) {
  return (
    matchesPath(pathname, item.href) ||
    item.children?.some((child) => matchesPath(pathname, child.href)) === true
  );
}

function getCustomerName(user: CurrentUser) {
  if (user.displayName) {
    return user.displayName;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return fullName || user.email;
}

function getCustomerInitials(user: CurrentUser) {
  const name = getCustomerName(user);
  const words = name.split(/\s+/).filter(Boolean);

  if (words.length > 1) {
    return `${words[0][0]}${words.at(-1)?.[0] ?? ""}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
}

function DesktopNavigation({
  pathname,
  items,
}: {
  pathname: string;
  items: readonly NavigationItem[];
}) {
  return (
    <nav aria-label="Điều hướng chính" className="hidden items-center lg:flex">
      {items.map((item) => {
        const isActive = isNavigationItemActive(pathname, item);

        if (!item.children) {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40",
                isActive && "text-primary",
              )}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <DropdownMenu key={item.label}>
            <DropdownMenuTrigger
              className={cn(
                "group inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 data-popup-open:text-primary",
                isActive && "text-primary",
              )}
            >
              {item.label}
              <ChevronDownIcon className="size-3.5 transition-transform group-data-popup-open:rotate-180" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={12}
              className="w-[22rem] rounded-2xl p-2 shadow-xl shadow-primary/8"
            >
              {item.children.map((child) => (
                <DropdownMenuItem
                  key={child.href}
                  render={<Link href={child.href} />}
                  className="group/item grid cursor-pointer gap-1 rounded-xl px-3 py-3.5"
                >
                  <span className="font-semibold text-foreground group-focus/item:text-primary">
                    {child.label}
                  </span>
                  {child.description ? (
                    <span className="text-xs leading-5 text-muted-foreground">
                      {child.description}
                    </span>
                  ) : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      })}
    </nav>
  );
}

type SessionActionsProps = {
  account: AccountContext | null;
  sessionLoaded: boolean;
  isLoggingOut: boolean;
  onLogout: () => void;
};

function MobileNavigation({
  pathname,
  account,
  navigationItems,
  sessionLoaded,
  isLoggingOut,
  onLogout,
}: {
  pathname: string;
  navigationItems: readonly NavigationItem[];
} & SessionActionsProps) {
  const [open, setOpen] = useState(false);
  const user = account?.user ?? null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className="lg:hidden"
            aria-label="Mở menu điều hướng"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent className="w-[min(92vw,25rem)] gap-0 p-0" showCloseButton={false}>
        <SheetHeader className="flex-row items-center justify-between border-b px-5 py-4">
          <SheetTitle className="sr-only">Điều hướng Pavex</SheetTitle>
          <SheetDescription className="sr-only">
            Menu điều hướng dành cho khách hàng Pavex.
          </SheetDescription>
          <BrandMark />
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Đóng menu điều hướng"
            onClick={() => setOpen(false)}
          >
            <XIcon />
          </Button>
        </SheetHeader>

        <nav aria-label="Điều hướng di động" className="flex-1 overflow-y-auto px-3 py-4">
          {navigationItems.map((item) => {
            const isActive = isNavigationItemActive(pathname, item);

            return item.children ? (
              <details key={item.label} className="group/nav" open={isActive}>
                <summary
                  className={cn(
                    "flex cursor-pointer list-none items-center justify-between rounded-xl px-3 py-3 text-base font-bold text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 [&::-webkit-details-marker]:hidden",
                    isActive && "text-primary",
                  )}
                >
                  {item.label}
                  <ChevronDownIcon className="size-4 transition-transform group-open/nav:rotate-180" />
                </summary>
                <div className="mb-2 ml-3 grid gap-1 border-l border-border pl-3">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-lg px-3 py-2.5 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40",
                        matchesPath(pathname, child.href) && "bg-muted font-semibold text-primary",
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </details>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block rounded-xl px-3 py-3 text-base font-bold text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40",
                  isActive && "text-primary",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t bg-muted/40 p-4">
          <div className="mb-3 flex items-center justify-between rounded-xl border bg-background px-3 py-2">
            <span className="text-sm font-semibold text-foreground">Giao diện</span>
            <ThemeSwitcher />
          </div>
          {!sessionLoaded ? (
            <div className="grid gap-2">
              <Skeleton className="h-10 rounded-lg" />
              <Skeleton className="h-9 rounded-lg" />
            </div>
          ) : user ? (
            <div className="grid gap-3">
              <div className="flex min-w-0 items-center gap-3 rounded-xl border bg-background p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-black text-primary">
                  {getCustomerInitials(user)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">
                    {getCustomerName(user)}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <Link
                href="/notifications"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                })}
                onClick={() => setOpen(false)}
              >
                <BellIcon />
                Thông báo
              </Link>
              {user.profileStatus === "Incomplete" ? (
                <Link
                  href="/complete-profile"
                  className={buttonVariants({ size: "lg" })}
                  onClick={() => setOpen(false)}
                >
                  Hoàn thiện hồ sơ
                </Link>
              ) : (
                <div className="grid gap-2">
                  <Link
                    href="/account/profile"
                    className={buttonVariants({
                      variant: "outline",
                      size: "lg",
                    })}
                    onClick={() => setOpen(false)}
                  >
                    <UserRoundIcon />
                    Hồ sơ cá nhân
                  </Link>
                  <Link
                    href="/account/addresses"
                    className={buttonVariants({
                      variant: "outline",
                      size: "lg",
                    })}
                    onClick={() => setOpen(false)}
                  >
                    <MapPinnedIcon />
                    Sổ địa chỉ
                  </Link>
                  {account?.capabilities.canManageMerchantProfile &&
                  !account.capabilities.canManageShipments ? (
                    <Link
                      href="/merchant/onboarding"
                      className={buttonVariants({
                        variant: "outline",
                        size: "lg",
                      })}
                      onClick={() => setOpen(false)}
                    >
                      <StoreIcon />
                      {account.merchant?.status === "Active"
                        ? "Hồ sơ shop"
                        : "Mở shop bán hàng"}
                    </Link>
                  ) : null}
                  {account?.capabilities.canManageShipments ? (
                    <div className="mt-2 grid gap-2 rounded-xl border bg-background p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-black text-foreground">Kênh bán hàng</p>
                        {account.merchant?.status === "Active" ? <VerifiedShopBadge /> : null}
                      </div>
                      {shopChannelLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            className={buttonVariants({
                              variant: link.href === "/shipments/new" ? "default" : "ghost",
                              size: "lg",
                              className: "justify-start",
                            })}
                            onClick={() => setOpen(false)}
                          >
                            <Icon />
                            {link.label}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              )}
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isLoggingOut}
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                {isLoggingOut ? (
                  <LoaderCircleIcon className="animate-spin" />
                ) : (
                  <LogOutIcon />
                )}
                Đăng xuất
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                className={buttonVariants({ variant: "outline", size: "lg" })}
                onClick={() => setOpen(false)}
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ size: "lg" })}
                onClick={() => setOpen(false)}
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DesktopSessionActions({
  account,
  sessionLoaded,
  isLoggingOut,
  onLogout,
}: SessionActionsProps) {
  const user = account?.user ?? null;
  if (!sessionLoaded) {
    return (
      <div className="ml-auto hidden items-center gap-2 lg:flex">
        <ThemeSwitcher />
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ml-auto hidden items-center gap-2 lg:flex">
        <ThemeSwitcher />
        <Link
          href="/login"
          className={buttonVariants({ variant: "ghost", size: "lg" })}
        >
          Đăng nhập
        </Link>
        <Link href="/register" className={buttonVariants({ size: "lg" })}>
          Đăng ký
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </div>
    );
  }

  return (
    <div className="ml-auto hidden items-center gap-2 lg:flex">
      <ThemeSwitcher />
      <NotificationBell enabled />
      {account?.capabilities.canManageShipments ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button size="lg" aria-label="Mở menu kênh bán hàng" />}
          >
            <StoreIcon />
            Kênh bán hàng
            <ChevronDownIcon className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={10} className="w-60 p-2">
            {account.merchant?.status === "Active" ? (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="grid gap-1.5 px-2 py-2">
                    <span className="truncate text-sm font-bold text-foreground">
                      {account.merchant.businessName}
                    </span>
                    <VerifiedShopBadge className="w-fit" />
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            ) : null}
            {shopChannelLinks.map((link) => {
              const Icon = link.icon;
              return (
                <DropdownMenuItem
                  key={link.href}
                  render={<Link href={link.href} />}
                  className="px-2.5 py-2.5"
                >
                  <Icon />
                  {link.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : account?.capabilities.canManageMerchantProfile ? (
        <Link
          href="/merchant/onboarding"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          <StoreIcon />
          Mở shop
        </Link>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="lg"
              className="max-w-56 gap-2 px-2.5"
              aria-label="Mở menu tài khoản"
            />
          }
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[0.65rem] font-black text-primary">
            {getCustomerInitials(user)}
          </span>
          <span className="truncate">{getCustomerName(user)}</span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-64 p-2">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="grid gap-0.5 px-2 py-2">
              <span className="truncate text-sm font-bold text-foreground">
                {getCustomerName(user)}
              </span>
              <span className="truncate font-normal text-muted-foreground">
                {user.email}
              </span>
              {account?.merchant?.status === "Active" ? (
                <VerifiedShopBadge className="mt-1 w-fit" />
              ) : null}
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            render={<Link href="/notifications" />}
            className="px-2.5 py-2.5"
          >
            <BellIcon />
            Thông báo
          </DropdownMenuItem>
          {user.profileStatus === "Incomplete" ? (
            <DropdownMenuItem
              render={<Link href="/complete-profile" />}
              className="px-2.5 py-2.5"
            >
              <UserRoundIcon />
              Hoàn thiện hồ sơ
            </DropdownMenuItem>
          ) : null}
          {account?.capabilities.canManageMerchantProfile ? (
            <DropdownMenuItem
              render={<Link href="/account/profile" />}
              className="px-2.5 py-2.5"
            >
              <UserRoundIcon />
              Hồ sơ cá nhân
            </DropdownMenuItem>
          ) : null}
          {account?.capabilities.canManageMerchantProfile ? (
            <DropdownMenuItem
              render={<Link href="/account/addresses" />}
              className="px-2.5 py-2.5"
            >
              <MapPinnedIcon />
              Sổ địa chỉ
            </DropdownMenuItem>
          ) : null}
          {user.profileStatus === "Completed" &&
          !account?.capabilities.canManageShipments ? (
            <DropdownMenuItem
              render={<Link href="/merchant/onboarding" />}
              className="px-2.5 py-2.5"
            >
              <StoreIcon />
              {account?.merchant?.status === "Active"
                ? "Hồ sơ shop"
                : "Mở shop bán hàng"}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            className="px-2.5 py-2.5"
            onClick={onLogout}
          >
            {isLoggingOut ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <LogOutIcon />
            )}
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { account, status, clear, refresh } = useAccountSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const sessionLoaded = status === "authenticated" || status === "anonymous";
  const navigationItems = getPrimaryNavigation(
    account?.capabilities.canManageShipments ?? false,
  );

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    clear();

    try {
      await logout();
      router.replace("/login");
      router.refresh();
    } catch {
      await refresh();
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="relative z-40">
      <div className="bg-utility text-white">
        <Container className="flex min-h-9 items-center justify-between gap-4 py-1.5 text-xs">
          <p className="hidden items-center gap-2 text-white/72 sm:flex">
            <span className="inline-block size-1.5 rounded-full bg-brand-accent" />
            Giao vận chủ động, theo dõi minh bạch
          </p>
          <div className="ml-auto flex items-center gap-4">
            <Link
              href="/tracking"
              className="inline-flex items-center gap-1.5 font-semibold text-white/82 transition-colors hover:text-white"
            >
              <PackageSearchIcon className="size-3.5" />
              Tra cứu vận đơn
            </Link>
            <Link
              href="/support"
              className="inline-flex items-center gap-1.5 font-semibold text-white/82 transition-colors hover:text-white"
            >
              <CircleHelpIcon className="size-3.5" />
              Hỗ trợ
            </Link>
          </div>
        </Container>
      </div>

      <div className="sticky top-0 border-b border-border/80 bg-background/92 backdrop-blur-xl supports-backdrop-filter:bg-background/82">
        <Container className="flex h-[4.5rem] items-center justify-between gap-5">
          <BrandMark />
          <DesktopNavigation pathname={pathname} items={navigationItems} />
          <DesktopSessionActions
            account={account}
            sessionLoaded={sessionLoaded}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />
          <MobileNavigation
            pathname={pathname}
            account={account}
            navigationItems={navigationItems}
            sessionLoaded={sessionLoaded}
            isLoggingOut={isLoggingOut}
            onLogout={handleLogout}
          />
        </Container>
      </div>
    </header>
  );
}

"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  LoaderCircleIcon,
  StoreIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useAccountSession } from "@/features/account/components/account-provider";

export function MerchantAccessGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, status, error, refresh } = useAccountSession();

  useEffect(() => {
    if (status === "anonymous") {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }

    if (
      status === "authenticated" &&
      account?.user.profileStatus !== "Completed"
    ) {
      router.replace(
        `/complete-profile?returnTo=${encodeURIComponent(pathname)}`,
      );
    }
  }, [account, pathname, router, status]);

  if (status === "loading" || status === "anonymous") {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border bg-card">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <LoaderCircleIcon className="size-4 animate-spin" />
          Đang kiểm tra quyền truy cập…
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-6">
        <div className="flex items-start gap-3 text-destructive">
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
          <div>
            <h2 className="font-heading text-lg font-black">
              Chưa thể kiểm tra quyền Merchant
            </h2>
            <p className="mt-1 text-sm leading-6">
              {error ?? "Vui lòng thử lại sau ít phút."}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => void refresh()}
        >
          Thử lại
        </Button>
      </div>
    );
  }

  if (!account || account.user.profileStatus !== "Completed") {
    return null;
  }

  // Approved, but the merchant role reaches the sign-in a few seconds after the approval.
  if (
    account.merchant?.status === "Active" &&
    !account.roles.includes("MERCHANT")
  ) {
    return (
      <div className="rounded-3xl border bg-card px-6 py-10 text-center shadow-sm sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <StoreIcon className="size-7" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-black tracking-tight">
          Cửa hàng đã được duyệt
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          Hệ thống đang cấp quyền cửa hàng cho tài khoản của bạn, thường chỉ mất vài giây. Nếu
          vẫn thấy thông báo này sau vài phút, vui lòng liên hệ Pavex.
        </p>
        <Button
          type="button"
          size="lg"
          className="mt-6"
          onClick={() => void refresh()}
        >
          Kiểm tra lại
        </Button>
      </div>
    );
  }

  if (!account.capabilities.canManageShipments) {
    const hasApplication = account.merchant !== null;

    return (
      <div className="rounded-3xl border bg-card px-6 py-10 text-center shadow-sm sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <StoreIcon className="size-7" />
        </span>
        <p className="mt-5 text-xs font-black tracking-[0.14em] text-primary uppercase">
          Không gian Merchant
        </p>
        <h2 className="mt-2 font-heading text-2xl font-black tracking-tight">
          {hasApplication
            ? "Quyền Merchant chưa hoạt động"
            : "Chức năng này dành cho Merchant"}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          {hasApplication
            ? "Theo dõi trạng thái hồ sơ và hoàn tất các yêu cầu xác minh trước khi quản lý vận đơn."
            : "Đăng ký hồ sơ đối tác ngay trên tài khoản hiện tại. Sau khi được duyệt, bạn có thể tạo và quản lý vận đơn."}
        </p>
        <Link
          href="/merchant/onboarding"
          className={buttonVariants({ size: "lg", className: "mt-6" })}
        >
          {hasApplication ? "Xem hồ sơ Merchant" : "Đăng ký Merchant"}
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </div>
    );
  }

  return children;
}

"use client";

import { AlertCircleIcon, LoaderCircleIcon, ReceiptTextIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useAccountSession } from "@/features/account/components/account-provider";

export function BillingAccessGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { account, status, error, refresh } = useAccountSession();

  useEffect(() => {
    if (status === "anonymous") {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
    }
  }, [pathname, router, status]);

  if (status === "loading" || status === "anonymous") {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border bg-card">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <LoaderCircleIcon className="size-4 animate-spin" />
          Đang kiểm tra quyền thanh toán…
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
            <h2 className="font-heading text-lg font-black">Chưa thể kiểm tra quyền Billing</h2>
            <p className="mt-1 text-sm leading-6">{error ?? "Vui lòng thử lại sau."}</p>
          </div>
        </div>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void refresh()}>
          Thử lại
        </Button>
      </div>
    );
  }

  const canReadBilling = account?.user.permissionCodes.includes("billing.invoices.read-own") ?? false;
  if (!account || !canReadBilling) {
    return (
      <div className="rounded-3xl border bg-card px-6 py-10 text-center shadow-sm sm:px-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ReceiptTextIcon className="size-7" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-black tracking-tight">Billing dành cho Merchant đang hoạt động</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          Khi hồ sơ Merchant được duyệt, bạn có thể xem hóa đơn, đối chiếu vận đơn và thanh toán trực tuyến qua PayOS tại đây.
        </p>
        <Link href="/merchant/onboarding" className={buttonVariants({ size: "lg", className: "mt-6" })}>
          Xem hồ sơ Merchant
        </Link>
      </div>
    );
  }

  return children;
}

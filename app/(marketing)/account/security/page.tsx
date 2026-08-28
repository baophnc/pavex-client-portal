import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { ChangePasswordForm } from "@/features/account/components/change-password-form";
import { SessionManagementPanel } from "@/features/account/components/session-list";

export const metadata: Metadata = {
  title: "Bảo mật tài khoản",
  description: "Quản lý mật khẩu và bảo mật tài khoản Pavex Express.",
};

export default function AccountSecurityPage() {
  return (
    <section className="relative overflow-hidden border-b bg-[linear-gradient(180deg,var(--surface-subtle),var(--background))] py-8 sm:py-12 lg:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_18%_0%,color-mix(in_oklch,var(--primary)_10%,transparent),transparent_42%)]"
      />
      <Container className="relative max-w-6xl">
        <header className="max-w-3xl">
          <div className="inline-flex items-center rounded-full border border-primary/12 bg-primary/[0.055] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
            Tài khoản của tôi
          </div>
          <h1 className="mt-4 font-heading text-3xl font-black tracking-[-0.04em] text-balance sm:text-4xl lg:text-[2.75rem]">
            Bảo mật tài khoản
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Cập nhật thông tin đăng nhập và kiểm soát các phiên còn hoạt động, với hành động nhạy cảm được xác nhận rõ ràng trước khi thực hiện.
          </p>
        </header>

        <AccountNavigation />

        <div className="grid max-w-4xl gap-6 lg:gap-7">
          <ChangePasswordForm />
          <SessionManagementPanel />
        </div>
      </Container>
    </section>
  );
}

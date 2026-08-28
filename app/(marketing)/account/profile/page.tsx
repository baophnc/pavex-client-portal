import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { AccountProfile } from "@/features/account/components/profile-form";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
  description: "Xem và cập nhật hồ sơ khách hàng Pavex Express.",
};

export default function AccountProfilePage() {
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
            Hồ sơ cá nhân
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Quản lý thông tin cá nhân được sử dụng xuyên suốt trải nghiệm Pavex, với trạng thái lưu và kiểm tra dữ liệu rõ ràng trên mọi thiết bị.
          </p>
        </header>

        <AccountNavigation />
        <AccountProfile />
      </Container>
    </section>
  );
}

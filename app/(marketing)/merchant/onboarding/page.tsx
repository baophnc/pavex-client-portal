import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { MerchantOnboarding } from "@/features/merchants/components/merchant-onboarding";

export const metadata: Metadata = {
  title: "Đăng ký đối tác Merchant",
  description: "Đăng ký và theo dõi trạng thái đối tác Merchant Pavex.",
};

export default function MerchantOnboardingPage() {
  return (
    <section className="border-b bg-surface-subtle py-12 sm:py-16">
      <Container className="max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-bold text-primary">Trở thành đối tác</p>
          <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">
            Merchant Pavex
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Mở thêm không gian vận hành dành cho người bán trên chính tài khoản Customer của bạn.
          </p>
        </div>

        <AccountNavigation />
        <MerchantOnboarding />
      </Container>
    </section>
  );
}

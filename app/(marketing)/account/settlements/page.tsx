import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { BillingAccessGate } from "@/features/billing/components/billing-gate";
import { PayoutAccountCard } from "@/features/billing/components/payout-account-card";
import { StatementList } from "@/features/billing/components/statement-list";

export const metadata: Metadata = {
  title: "Đối soát tiền thu hộ | Pavex Express",
  description: "Theo dõi tiền thu hộ, cước vận chuyển được cấn trừ và các lần Pavex chuyển tiền cho Merchant.",
};

export default function SettlementsPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-6xl">
        <header className="max-w-3xl">
          <p className="text-sm font-bold text-primary">Tài khoản của tôi</p>
          <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">Đối soát tiền thu hộ</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Mỗi kỳ, tiền thu hộ đã về bưu cục được trừ cước vận chuyển. Phần dư Pavex chuyển cho bạn; phần cước còn thiếu nằm trong hóa đơn.
          </p>
        </header>
        <AccountNavigation />
        <BillingAccessGate>
          <div className="grid gap-6">
            <PayoutAccountCard />
            <StatementList />
          </div>
        </BillingAccessGate>
      </Container>
    </section>
  );
}

import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { BillingAccessGate } from "@/features/billing/components/billing-gate";
import { InvoiceList } from "@/features/billing/components/invoice-list";

export const metadata: Metadata = {
  title: "Hóa đơn Merchant | Pavex Express",
  description: "Theo dõi hóa đơn và thanh toán Merchant qua PayOS.",
};

export default function BillingPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-6xl">
        <header className="max-w-3xl">
          <p className="text-sm font-bold text-primary">Tài khoản của tôi</p>
          <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">Hóa đơn & thanh toán</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Đối chiếu các vận đơn đã được xuất hóa đơn, theo dõi số dư và thanh toán an toàn qua PayOS.
          </p>
        </header>
        <AccountNavigation />
        <BillingAccessGate>
          <InvoiceList />
        </BillingAccessGate>
      </Container>
    </section>
  );
}

import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { ShopDashboard } from "@/features/shop/components/shop-dashboard";
import { privatePageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Tổng quan shop",
  description: "Đơn hàng, giao hàng và tiền thu hộ của shop trên Pavex.",
};

export default function ShopPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-6xl">
        <header className="max-w-3xl">
          <p className="text-sm font-bold text-primary">Kênh bán hàng</p>
          <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">Tổng quan shop</h1>
        </header>
        <AccountNavigation />
        <MerchantAccessGate>
          <ShopDashboard />
        </MerchantAccessGate>
      </Container>
    </section>
  );
}

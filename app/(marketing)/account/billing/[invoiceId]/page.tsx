import type { Metadata } from "next";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { BillingAccessGate } from "@/features/billing/components/billing-gate";
import { InvoiceDetail } from "@/features/billing/components/invoice-detail";

export const metadata: Metadata = {
  title: "Chi tiết hóa đơn | Pavex Express",
};

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;

  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-6xl">
        <AccountNavigation />
        <Link href="/account/billing" className={buttonVariants({ variant: "ghost", className: "mb-5 -ml-2" })}>
          <ArrowLeftIcon /> Quay lại hóa đơn
        </Link>
        <BillingAccessGate>
          <InvoiceDetail invoiceId={invoiceId} />
        </BillingAccessGate>
      </Container>
    </section>
  );
}

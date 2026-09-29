import type { Metadata } from "next";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { BillingAccessGate } from "@/features/billing/components/billing-gate";
import { StatementDetail } from "@/features/billing/components/statement-detail";

export const metadata: Metadata = {
  title: "Chi tiết đối soát | Pavex Express",
};

export default async function StatementDetailPage({
  params,
}: {
  params: Promise<{ statementId: string }>;
}) {
  const { statementId } = await params;

  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-6xl">
        <AccountNavigation />
        <Link href="/account/settlements" className={buttonVariants({ variant: "ghost", className: "mb-5 -ml-2" })}>
          <ArrowLeftIcon /> Quay lại đối soát
        </Link>
        <BillingAccessGate>
          <StatementDetail statementId={statementId} />
        </BillingAccessGate>
      </Container>
    </section>
  );
}

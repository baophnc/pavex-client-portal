import type { Metadata } from "next";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { ShipmentDetail } from "@/features/shipments/components/shipment-detail";

export const metadata: Metadata = {
  title: "Chi tiết vận đơn | Pavex Express",
};

export default async function ShipmentDetailPage({
  params,
}: {
  params: Promise<{ shipmentId: string }>;
}) {
  const { shipmentId } = await params;

  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-7xl">
        <Link href="/shipments" className={buttonVariants({ variant: "ghost", className: "mb-5 -ml-2" })}>
          <ArrowLeftIcon /> Quay lại danh sách
        </Link>
        <MerchantAccessGate>
          <ShipmentDetail shipmentId={shipmentId} />
        </MerchantAccessGate>
      </Container>
    </section>
  );
}

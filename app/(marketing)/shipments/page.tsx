import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { ShipmentList } from "@/features/shipments/components/shipment-list";
import { type ShipmentStatus, shipmentStatuses } from "@/lib/shipments/contracts";

export const metadata: Metadata = {
  title: "Đơn hàng của shop",
  description: "Theo dõi và quản lý các vận đơn của shop trên Pavex.",
};

export default async function ShipmentsPage({ searchParams }: PageProps<"/shipments">) {
  const { status } = await searchParams;
  const initialStatus = typeof status === "string" && shipmentStatuses.includes(status as ShipmentStatus)
    ? (status as ShipmentStatus)
    : "";

  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">Trung tâm vận đơn</p>
          <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-5xl">Đơn hàng của shop</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">Theo dõi trạng thái, cước phí, COD và bưu cục phụ trách của từng vận đơn.</p>
        </div>
        <div className="mt-8">
          <MerchantAccessGate>
            <ShipmentList key={initialStatus} initialStatus={initialStatus} />
          </MerchantAccessGate>
        </div>
      </Container>
    </section>
  );
}

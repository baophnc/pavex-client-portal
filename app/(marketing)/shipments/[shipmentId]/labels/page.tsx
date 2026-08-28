import type { Metadata } from "next";
import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { ShipmentLabels } from "@/features/shipments/components/shipment-labels";

export const metadata: Metadata = {
  title: "Nhãn kiện | Pavex Express",
};

export default async function ShipmentLabelsPage({
  params,
}: {
  params: Promise<{ shipmentId: string }>;
}) {
  const { shipmentId } = await params;

  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14 print:border-0 print:bg-white print:p-0">
      <Container className="max-w-7xl print:max-w-none print:p-0">
        <div className="mb-6 print:hidden">
          <Link href={`/shipments/${shipmentId}`} className={buttonVariants({ variant: "ghost", className: "-ml-2" })}>
            <ArrowLeftIcon /> Quay lại vận đơn
          </Link>
          <h1 className="mt-4 font-heading text-3xl font-black tracking-tight sm:text-4xl">Nhãn kiện</h1>
          <p className="mt-2 text-sm text-muted-foreground">QR được tạo trực tiếp trong trình duyệt từ payload đã ký của backend, không gửi dữ liệu sang dịch vụ QR bên thứ ba.</p>
        </div>
        <MerchantAccessGate>
          <ShipmentLabels shipmentId={shipmentId} />
        </MerchantAccessGate>
      </Container>
    </section>
  );
}

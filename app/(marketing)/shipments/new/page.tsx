import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { CreateShipmentForm } from "@/features/shipments/components/create-shipment-form";

export const metadata: Metadata = {
  title: "Tạo vận đơn",
  description: "Tạo vận đơn nhiều kiện, tính cước và tự động phân tuyến qua mạng lưới Pavex.",
};

export default function CreateShipmentPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-7xl">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">Tạo vận đơn cho đối tác</p>
          <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-5xl">Một vận đơn, nhiều kiện hàng.</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Khai báo người gửi, người nhận và từng kiện để tính cước, sau đó chọn dịch vụ phù hợp trước khi xác nhận vận đơn.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-5">
            <Link href="/shipments" className={buttonVariants({ variant: "link", className: "px-0" })}>
              Xem danh sách vận đơn
            </Link>
            <Link href="/shipments/import" className={buttonVariants({ variant: "link", className: "px-0" })}>
              Có nhiều đơn? Tạo hàng loạt từ Excel
            </Link>
          </div>
        </div>
        <MerchantAccessGate>
          <CreateShipmentForm />
        </MerchantAccessGate>
      </Container>
    </section>
  );
}

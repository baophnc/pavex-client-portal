import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { CreateShipmentForm } from "@/features/shipments/components/create-shipment-form";

export const metadata: Metadata = {
  title: "Tạo vận đơn | Pavex Express",
  description: "Tạo vận đơn nhiều kiện, nhận báo giá và tự động phân tuyến hub Pavex.",
};

export default function CreateShipmentPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-7xl">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">Khởi tạo vận đơn Merchant</p>
          <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-5xl">Một vận đơn, nhiều kiện hàng.</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Khai báo người gửi, người nhận và từng kiện để nhận báo giá thật, sau đó chọn dịch vụ phù hợp trước bước xác nhận vận đơn.
          </p>
          <Link href="/shipments" className={buttonVariants({ variant: "link", className: "mt-2 px-0" })}>
            Xem danh sách vận đơn
          </Link>
        </div>
        <MerchantAccessGate>
          <CreateShipmentForm />
        </MerchantAccessGate>
      </Container>
    </section>
  );
}

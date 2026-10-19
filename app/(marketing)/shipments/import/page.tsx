import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { MerchantAccessGate } from "@/features/account/components/merchant-gate";
import { BulkImport } from "@/features/shipments/import/bulk-import";

export const metadata: Metadata = {
  title: "Tạo đơn hàng loạt",
  description: "Tạo nhiều vận đơn cùng lúc từ một file Excel.",
};

export default function BulkImportPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-7xl">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">Tạo đơn hàng loạt</p>
          <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-5xl">Nhiều đơn, một file Excel.</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Điền đơn vào file mẫu, tải lên để kiểm tra từng dòng, rồi tạo tất cả vận đơn hợp lệ. Cước được tính cho từng
            đơn theo dịch vụ bạn chọn; tải lại cùng file không tạo trùng các đơn đã tạo.
          </p>
          <Link href="/shipments" className={buttonVariants({ variant: "link", className: "mt-2 px-0" })}>
            Xem danh sách vận đơn
          </Link>
        </div>
        <MerchantAccessGate>
          <BulkImport />
        </MerchantAccessGate>
      </Container>
    </section>
  );
}

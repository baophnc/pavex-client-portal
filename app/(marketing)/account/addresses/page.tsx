import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { AddressBook } from "@/features/addresses/components/address-book";
import { PickupAddressBook } from "@/features/merchants/components/pickup-address-book";

export const metadata: Metadata = {
  title: "Sổ địa chỉ",
  description: "Quản lý địa chỉ giao nhận thường dùng trên Pavex Express.",
};

export default function AddressesPage() {
  return (
    <section className="border-b bg-surface-subtle py-12 sm:py-16">
      <Container className="max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-primary">Tài khoản của tôi</p>
            <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">
              Sổ địa chỉ
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Lưu địa chỉ giao nhận thường dùng. Nếu bạn là Merchant, quản lý
              điểm lấy hàng vận hành ở khu vực riêng bên dưới.
            </p>
          </div>
        </div>

        <AccountNavigation />

        <section aria-labelledby="personal-addresses-title">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-primary">Cá nhân</p>
            <h2 id="personal-addresses-title" className="mt-1 font-heading text-2xl font-black">
              Địa chỉ thường dùng
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Lưu người nhận và các địa chỉ giao nhận hay dùng. Các địa chỉ này không thay thế điểm lấy hàng Merchant.
            </p>
          </div>
          <AddressBook />
        </section>

        <PickupAddressBook />
      </Container>
    </section>
  );
}

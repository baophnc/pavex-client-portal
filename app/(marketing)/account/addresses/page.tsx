import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { AccountNavigation } from "@/features/account/components/account-nav";
import { AddressBook } from "@/features/addresses/components/address-book";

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
              Lưu địa chỉ người gửi và người nhận thường dùng để tạo vận đơn nhanh,
              chính xác hơn.
            </p>
          </div>
        </div>

        <AccountNavigation />

        <AddressBook />
      </Container>
    </section>
  );
}

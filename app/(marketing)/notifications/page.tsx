import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { NotificationCenter } from "@/features/notifications/components/notification-center";

export const metadata: Metadata = {
  title: "Thông báo | Pavex Express",
  description: "Theo dõi cập nhật tài khoản và hành trình vận đơn Pavex.",
};

export default function NotificationsPage() {
  return (
    <section className="border-b bg-surface-subtle py-10 sm:py-14">
      <Container className="max-w-5xl">
        <div className="max-w-3xl">
          <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">Hộp thư của bạn</p>
          <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-5xl">Thông báo</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">Theo dõi những thay đổi quan trọng về tài khoản, cước phí và hành trình vận đơn.</p>
        </div>
        <div className="mt-8"><NotificationCenter /></div>
      </Container>
    </section>
  );
}

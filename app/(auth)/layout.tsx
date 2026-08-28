import type { Metadata } from "next";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  LockKeyholeIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/layout/brand-mark";
import { privatePageMetadata } from "@/lib/seo";

export const metadata: Metadata = privatePageMetadata;

const highlights = [
  {
    icon: LockKeyholeIcon,
    title: "Phiên được bảo vệ phía máy chủ",
    description: "Thông tin phiên nhạy cảm không được lưu trong JavaScript của trình duyệt.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Một tài khoản Pavex thống nhất",
    description: "Dùng cùng danh tính để truy cập các trải nghiệm được cấp cho tài khoản của bạn.",
  },
  {
    icon: SparklesIcon,
    title: "Trải nghiệm gọn và liền mạch",
    description: "Tập trung vào tác vụ chính với luồng xác thực rõ ràng trên mọi kích thước màn hình.",
  },
] as const;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-svh overflow-hidden bg-background lg:grid-cols-[minmax(27rem,0.92fr)_minmax(36rem,1.08fr)]">
      <section className="relative hidden overflow-hidden bg-utility text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14 2xl:p-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.055)_1px,transparent_1px)] bg-[size:4.75rem_4.75rem] [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-28 -right-24 size-[28rem] rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-28 -left-16 size-80 rounded-full bg-brand-accent/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-6">
          <BrandMark inverse />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-white/68 outline-none transition-colors hover:bg-white/8 hover:text-white focus-visible:ring-3 focus-visible:ring-white/30"
          >
            <ArrowLeftIcon className="size-4" />
            Trang chủ
          </Link>
        </div>

        <div className="relative z-10 max-w-xl py-14 xl:py-18">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-brand-accent backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-brand-accent shadow-[0_0_1rem_var(--brand-accent)]" />
            Pavex Web
          </div>
          <h1 className="mt-6 max-w-lg font-heading text-4xl font-black leading-[1.08] tracking-[-0.05em] text-balance xl:text-5xl 2xl:text-[3.5rem]">
            Đăng nhập an toàn. Tiếp tục công việc liền mạch.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/62">
            Truy cập đúng trải nghiệm dành cho tài khoản Customer, Merchant hoặc các chức năng cá nhân được Pavex cho phép.
          </p>

          <div className="mt-10 grid gap-3">
            {highlights.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group flex items-start gap-4 rounded-2xl border border-white/8 bg-white/[0.045] p-4 backdrop-blur-sm transition-colors hover:bg-white/[0.065]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/8 bg-white/8 text-brand-accent transition-transform group-hover:-translate-y-0.5">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-1 text-xs leading-5 text-white/52">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-6 text-xs text-white/42">
          <p>© {new Date().getFullYear()} Pavex Express</p>
          <p>Bảo mật • Tin cậy • Đa thiết bị</p>
        </div>
      </section>

      <section className="relative flex min-h-svh flex-col bg-[linear-gradient(180deg,var(--background),var(--surface-subtle))]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_2%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_34%),radial-gradient(circle_at_8%_92%,color-mix(in_oklch,var(--brand-accent)_12%,transparent),transparent_30%)]"
        />

        <div className="relative z-10 flex items-center justify-between border-b border-border/70 bg-background/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:hidden">
          <BrandMark />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <ArrowLeftIcon className="size-4" />
            Trang chủ
          </Link>
        </div>

        <div className="relative z-10 flex flex-1 items-center justify-center px-3 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-10 lg:px-10 xl:px-14">
          <div className="w-full max-w-[35rem] rounded-[1.75rem] border border-border/75 bg-card/92 p-5 shadow-[0_1.5rem_5rem_-2.25rem_color-mix(in_oklch,var(--foreground)_24%,transparent)] backdrop-blur-xl sm:rounded-[2rem] sm:p-8 lg:p-9">
            <div className="mx-auto w-full max-w-[30rem]">{children}</div>
          </div>
        </div>
      </section>
    </main>
  );
}

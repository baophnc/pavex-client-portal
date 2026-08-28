import { ArrowUpRightIcon, CalculatorIcon, HeadphonesIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { footerNavigation } from "@/lib/navigation";

import { BrandMark } from "./brand-mark";
import { Container } from "./container";

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <div>
      <h2 className="text-sm font-bold tracking-wide text-white">{title}</h2>
      <ul className="mt-4 grid gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-white/62 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-utility text-white">
      <Container className="py-6 sm:py-8">
        <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-5 sm:p-7 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="flex max-w-2xl items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-accent text-brand-accent-foreground">
              <CalculatorIcon className="size-5" />
            </span>
            <div>
              <p className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
                Chủ động chi phí trước khi gửi
              </p>
              <p className="mt-1 text-sm leading-6 text-white/62">
                Khai báo điểm gửi, điểm nhận và kiện hàng để xem mức cước dự kiến.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row lg:mt-0">
            <Link
              href="/support"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "border-white/18 bg-transparent text-white hover:bg-white/10 hover:text-white",
              })}
            >
              <HeadphonesIcon data-icon="inline-start" />
              Cần hỗ trợ
            </Link>
            <Link
              href="/pricing"
              className={buttonVariants({
                size: "lg",
                className:
                  "bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent/88",
              })}
            >
              Ước tính cước
              <ArrowUpRightIcon data-icon="inline-end" />
            </Link>
          </div>
        </div>
      </Container>

      <div className="border-t border-white/8">
        <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-12 lg:py-16">
          <div className="max-w-sm">
            <BrandMark inverse />
            <p className="mt-5 text-sm leading-7 text-white/62">
              Pavex kết nối người gửi, người nhận và đội ngũ vận hành bằng một trải nghiệm giao vận rõ ràng, nhất quán.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/72">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Hệ thống đang hoạt động ổn định
            </div>
          </div>
          <FooterLinks title="Dịch vụ" links={footerNavigation.services} />
          <FooterLinks title="Tài nguyên" links={footerNavigation.resources} />
          <FooterLinks title="Công ty" links={footerNavigation.company} />
        </Container>
      </div>

      <div className="border-t border-white/8">
        <Container className="flex flex-col gap-3 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pavex Express. Bảo lưu mọi quyền.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Quyền riêng tư
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Điều khoản
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}

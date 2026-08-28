import {
  ArrowRightIcon,
  BookOpenIcon,
  BoxesIcon,
  CalculatorIcon,
  CalendarDaysIcon,
  MapPinnedIcon,
  PackageSearchIcon,
  SendIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { ContentCta, ContentSection, InfoCard, StepList } from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import {
  blogCategoryDetails,
  blogPosts,
} from "@/features/blog/data/blog-posts";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Giao vận rõ ràng cho mọi hành trình",
  description:
    "Báo giá, tạo vận đơn nhiều kiện, tìm hub và theo dõi từng mốc hành trình với Pavex Express.",
  path: "/",
  keywords: ["giao hàng Pavex", "tạo vận đơn", "mạng lưới hub"],
});

const shipmentSteps = [
  { title: "Khai báo từng kiện", description: "Nhập nội dung, trọng lượng, kích thước và giá trị của mỗi kiện trong vận đơn." },
  { title: "Xem giá và tuyến", description: "So sánh dịch vụ, người trả phí và thông tin hub dự kiến trước khi xác nhận." },
  { title: "Theo dõi hành trình", description: "Dùng mã PAVEX để xem các mốc tiếp nhận, trung chuyển và giao nhận đã ghi nhận." },
] as const;

const latestPosts = blogPosts.slice(0, 3);

function formatPostDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default function Home() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b bg-surface-subtle">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
      />
      <div
        aria-hidden="true"
        className="absolute top-10 left-[62%] -z-10 size-80 rounded-full bg-brand-accent/18 blur-3xl"
      />
      <Container className="grid min-h-[34rem] items-center gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/12 bg-background/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary shadow-sm">
            <span className="size-1.5 rounded-full bg-brand-accent" />
            Pavex Express
          </p>
          <h1 className="mt-6 max-w-3xl font-heading text-4xl font-black tracking-[-0.045em] text-balance text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.04]">
            Giao vận rõ ràng cho mọi hành trình.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Tạo vận đơn nhiều kiện, nhận báo giá rõ ràng và theo dõi từng mốc khai thác trên một hành trình thống nhất.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/tracking"
              className={buttonVariants({ size: "lg", className: "h-11 px-4" })}
            >
              <PackageSearchIcon data-icon="inline-start" />
              Tra cứu vận đơn
            </Link>
            <Link
              href="/shipments/new"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 px-4",
              })}
            >
              <SendIcon data-icon="inline-start" />
              Bắt đầu gửi hàng
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-lg lg:block" aria-hidden="true">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-primary/[0.035] rotate-3" />
          <div className="relative overflow-hidden rounded-[2rem] border border-primary/10 bg-background p-5 shadow-2xl shadow-primary/10">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <div className="h-2.5 w-24 rounded-full bg-primary/16" />
                <div className="mt-2 h-2 w-36 rounded-full bg-muted" />
              </div>
              <div className="size-10 rounded-2xl bg-brand-accent/25" />
            </div>
            <div className="mt-6 grid gap-4">
              {[72, 88, 64].map((width, index) => (
                <div key={width} className="flex items-center gap-4 rounded-2xl border p-4">
                  <div
                    className={index === 1 ? "size-11 rounded-xl bg-brand-accent/22" : "size-11 rounded-xl bg-primary/9"}
                  />
                  <div className="flex-1">
                    <div className="h-2.5 rounded-full bg-foreground/12" style={{ width: `${width}%` }} />
                    <div className="mt-2 h-2 w-2/5 rounded-full bg-muted" />
                  </div>
                  <div className="size-2 rounded-full bg-emerald-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
      </section>
      <MarketingPageCarousel page="home" />
      <ContentSection title="Từ báo giá đến giao nhận, không mất dấu dữ liệu" description="Pavex tổ chức trải nghiệm quanh vận đơn, kiện hàng và mạng lưới trung tâm khai thác.">
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard icon={CalculatorIcon} title="Cước phí có giải thích" description="So sánh Standard và Express từ trọng lượng tính cước, vùng phục vụ, COD và các phụ phí liên quan." />
          <InfoCard icon={BoxesIcon} title="Một vận đơn, nhiều kiện" description="Mỗi kiện giữ thông tin cân đo và nội dung riêng, giúp báo giá và khai thác chính xác hơn." />
          <InfoCard icon={MapPinnedIcon} title="Định tuyến theo địa chỉ" description="Hub gửi, hub nhận và tuyến trung chuyển được xác định từ địa chỉ cùng điều kiện vận hành." />
        </div>
      </ContentSection>
      <ContentSection muted title="Gửi hàng trong ba bước">
        <StepList steps={shipmentSteps} />
      </ContentSection>
      <ContentSection
        eyebrow="Blog Pavex"
        title="Kiến thức giao vận mới nhất"
        description="Tìm hiểu quy trình trước khi tạo vận đơn để khai báo chính xác và chủ động xử lý tình huống."
      >
        <div className="grid gap-5 md:grid-cols-3">
          {latestPosts.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col rounded-3xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/8 sm:p-6"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <BookOpenIcon className="size-5" />
              </span>
              <p className="mt-5 text-xs font-black tracking-[0.11em] text-primary uppercase">
                {blogCategoryDetails[post.category].label}
              </p>
              <h2 className="mt-2 font-heading text-xl font-black tracking-tight group-hover:text-primary">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-muted-foreground">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
                <CalendarDaysIcon className="size-3.5" />
                <time dateTime={post.publishedAt}>
                  {formatPostDate(post.publishedAt)}
                </time>
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
              >
                Đọc bài viết <ArrowRightIcon className="size-4" />
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/blog"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Xem toàn bộ Blog
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </div>
      </ContentSection>
      <ContentCta title="Bắt đầu bằng một báo giá thực tế" description="Đăng nhập, chọn địa chỉ và khai báo đúng từng kiện để hệ thống tính phí trước khi tạo vận đơn." href="/shipments/new" label="Tạo vận đơn" />
    </>
  );
}

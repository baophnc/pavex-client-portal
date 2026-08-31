import {
  BadgeDollarSignIcon,
  BoxIcon,
  CalculatorIcon,
  MapPinnedIcon,
  PackageCheckIcon,
  ScaleIcon,
  TimerIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import {
  ContentSection,
  InfoCard,
  StepList,
} from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import { PricingCalculator } from "@/features/pricing/components/pricing-calculator";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Ước tính cước giao hàng",
  description:
    "Ước tính cước Pavex theo địa điểm, số kiện, cân nặng, kích thước, dịch vụ và tiền thu hộ; đồng thời hiểu các yếu tố có thể làm cước thay đổi.",
  path: "/pricing",
  keywords: [
    "tính cước giao hàng",
    "báo giá vận chuyển",
    "phí thu hộ",
    "trọng lượng quy đổi",
    "Tiêu chuẩn Nhanh",
  ],
});

const quoteSteps = [
  {
    title: "Nhập đúng tuyến gửi và nhận",
    description:
      "Địa chỉ đủ chi tiết giúp hệ thống xác định vùng phục vụ và dữ liệu tuyến dùng để tính cước.",
  },
  {
    title: "Khai báo từng kiện",
    description:
      "Cân sau khi đóng gói và nhập kích thước thực tế của từng kiện thay vì gộp nhiều thùng thành một kiện giả định.",
  },
  {
    title: "So sánh dịch vụ trên cùng dữ liệu",
    description:
      "Giữ nguyên địa chỉ, kiện hàng và tiền thu hộ khi so sánh Tiêu chuẩn với Nhanh để phần chênh lệch có ý nghĩa.",
  },
] as const;

const faqs = [
  [
    "Vì sao cước thực tế có thể khác mức ước tính ban đầu?",
    "Mức cước được tính từ dữ liệu bạn khai báo tại thời điểm yêu cầu. Nếu cân đo, địa chỉ, dịch vụ hoặc điều kiện liên quan thay đổi, cước có thể cần được tính lại.",
  ],
  [
    "Nên cân kiện trước hay sau khi đóng gói?",
    "Nên cân sau khi đã đóng gói hoàn chỉnh vì hộp và vật liệu bảo vệ là một phần trọng lượng thực tế khi bàn giao.",
  ],
  [
    "Một vận đơn nhiều kiện có cần nhập từng kiện không?",
    "Có. Mỗi kiện vật lý nên có cân nặng và kích thước riêng để kết quả tính cước phản ánh đúng dữ liệu thực tế hơn.",
  ],
  [
    "Tiền thu hộ có giống giá trị hàng hóa không?",
    "Không. Tiền thu hộ là khoản Pavex thu từ người nhận; giá trị khai báo dùng cho chính sách giá trị hàng hóa và bảo hiểm.",
  ],
  [
    "Tiêu chuẩn hay Nhanh luôn rẻ hơn?",
    "Không nên kết luận từ tên dịch vụ. Hãy nhập cùng một bộ dữ liệu vào công cụ tính cước và so sánh kết quả tại thời điểm tạo yêu cầu.",
  ],
] as const;

export default function PricingPage() {
  return (
    <>
      <header className="relative isolate overflow-hidden border-b bg-surface-subtle py-12 sm:py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
        />
        <div
          aria-hidden="true"
          className="absolute top-0 left-[65%] -z-10 size-80 rounded-full bg-brand-accent/12 blur-3xl"
        />

        <Container className="max-w-7xl">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/12 bg-background/80 px-3 py-1.5 text-xs font-bold tracking-[0.12em] text-primary uppercase shadow-sm">
              <span className="size-1.5 rounded-full bg-brand-accent" />
              Công cụ tính cước Pavex
            </p>
            <h1 className="mt-5 font-heading text-4xl font-black tracking-[-0.045em] text-balance sm:text-5xl">
              Biết trước chi phí. Hiểu vì sao có con số đó.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              Nhập địa chỉ và dữ liệu từng kiện để so sánh dịch vụ. Bên dưới công cụ là hướng dẫn đọc chi tiết cước, chuẩn bị số đo và kiểm tra các yếu tố thường làm cước thay đổi.
            </p>
          </div>
        </Container>
      </header>

      <MarketingPageCarousel page="pricing" />

      <section className="border-b bg-surface-subtle py-12 sm:py-16 lg:py-20">
        <Container className="max-w-7xl">
          <PricingCalculator />
        </Container>
      </section>

      <ContentSection
        eyebrow="Cước được hình thành từ dữ liệu"
        title="Bốn nhóm thông tin nên kiểm tra trước khi so sánh giá"
        description="Một kết quả tính cước đáng tin cậy bắt đầu từ dữ liệu đầu vào chính xác. Nếu thay đổi một yếu tố, hãy xem lại toàn bộ kết quả thay vì chỉ nhìn tổng tiền cũ."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard
            icon={MapPinnedIcon}
            title="Địa chỉ và vùng phục vụ"
            description="Tuyến gửi - nhận ảnh hưởng khả năng phục vụ, hành trình dự kiến và các thành phần giá liên quan đến khu vực."
          />
          <InfoCard
            icon={ScaleIcon}
            title="Cân nặng và kích thước"
            description="Trọng lượng thực và không gian kiện chiếm đều quan trọng; hãy cân đo sau khi đã đóng gói hoàn chỉnh."
          />
          <InfoCard
            icon={TimerIcon}
            title="Loại dịch vụ"
            description="So sánh Tiêu chuẩn và Nhanh trên cùng dữ liệu để biết phần chênh lệch đến từ mức ưu tiên thời gian."
          />
          <InfoCard
            icon={BadgeDollarSignIcon}
            title="Thu hộ và giá trị khai báo"
            description="Nhập khoản thu hộ và giá trị khai báo trước khi xác nhận để chi tiết cước phản ánh đúng yêu cầu."
          />
        </div>
      </ContentSection>

      <ContentSection
        muted
        title="Ba bước để có mức cước sát dữ liệu bàn giao hơn"
      >
        <StepList steps={quoteSteps} />
      </ContentSection>

      <ContentSection
        title="Vì sao bao bì cũng ảnh hưởng đến cước?"
        description="Một kiện được tính cước trước khi đóng hộp có thể khác đáng kể với kiện sau khi thêm thùng, vật liệu chèn và lớp bảo vệ."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={BoxIcon}
            title="Đo ở điểm lớn nhất"
            description="Chiều dài, rộng và cao nên phản ánh kích thước thực tế của bao bì ngoài sau khi đã niêm phong."
          />
          <InfoCard
            icon={PackageCheckIcon}
            title="Mỗi kiện một bộ số đo"
            description="Vận đơn nhiều thùng cần dữ liệu riêng cho từng kiện để cước và hành trình có thể đối chiếu rõ ràng."
          />
          <InfoCard
            icon={CalculatorIcon}
            title="Kiểm tra trước khi xác nhận"
            description="Nếu bạn thay hộp, tăng số kiện hoặc điều chỉnh tiền thu hộ, hãy tính lại cước thay vì sử dụng con số cũ."
            tone="accent"
          />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/blog/trong-luong-quy-doi-va-cach-tinh-cuoc" className={buttonVariants({ variant: "outline" })}>
            Đọc về trọng lượng quy đổi
          </Link>
          <Link href="/blog/cach-chon-standard-hay-express" className={buttonVariants({ variant: "outline" })}>
            Tiêu chuẩn hay Nhanh?
          </Link>
        </div>
      </ContentSection>

      <ContentSection muted title="Câu hỏi thường gặp về tính cước">
        <div className="mx-auto max-w-4xl divide-y rounded-2xl border bg-card px-5 sm:px-7">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group py-5">
              <summary className="cursor-pointer list-none font-heading font-black marker:hidden">
                {question}
                <span className="float-right text-primary group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 pr-8 text-sm leading-7 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </ContentSection>
    </>
  );
}

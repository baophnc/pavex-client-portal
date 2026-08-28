import {
  CircleHelpIcon,
  Clock3Icon,
  MapPinnedIcon,
  PackageSearchIcon,
  RefreshCwIcon,
  ScanLineIcon,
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
import { TrackingExperience } from "@/features/shipments/components/tracking-experience";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Tra cứu vận đơn",
  description:
    "Nhập mã PAVEX để theo dõi trạng thái và các mốc hành trình; xem hướng dẫn đọc trạng thái và biết khi nào nên liên hệ hỗ trợ.",
  path: "/tracking",
  keywords: [
    "tra cứu mã vận đơn",
    "theo dõi đơn hàng",
    "mã PAVEX",
    "trạng thái vận đơn",
  ],
});

const readingSteps = [
  {
    title: "Xác định mốc mới nhất",
    description:
      "Ghi lại thời gian và nội dung mốc gần nhất thay vì chỉ nhìn tổng trạng thái của vận đơn.",
  },
  {
    title: "Đọc mốc trong bối cảnh hành trình",
    description:
      "Xem kiện đang ở giai đoạn tiếp nhận, trung chuyển hay phân phối và so sánh với mốc ngay trước đó.",
  },
  {
    title: "Đối chiếu thời gian dự kiến",
    description:
      "Khoảng chờ giữa hai mốc không tự động là bất thường; hãy xem cùng thời gian dự kiến và tình trạng bàn giao thực tế.",
  },
] as const;

const faqs = [
  [
    "Tra cứu không ra mã PAVEX thì nên làm gì?",
    "Kiểm tra lại ký tự, loại bỏ khoảng trắng thừa và đối chiếu mã từ nguồn tạo vận đơn hoặc nhãn. Nếu mã vẫn không có dữ liệu dù kiện đã được bàn giao, hãy liên hệ hỗ trợ.",
  ],
  [
    "Vì sao vài giờ chưa có trạng thái mới?",
    "Không phải mọi thời điểm trong hành trình đều phát sinh một mốc mới. Kiện có thể đang di chuyển giữa hai điểm khai thác và chỉ cập nhật khi có sự kiện tiếp theo được ghi nhận.",
  ],
  [
    "Vận đơn nhiều kiện có thể có trạng thái khác nhau không?",
    "Có thể trong một khoảng thời gian ngắn vì từng kiện là một đơn vị vật lý riêng. Hãy kiểm tra phạm vi từng kiện nếu giao diện có hiển thị.",
  ],
  [
    "Có nên tạo lại vận đơn khi trạng thái chậm cập nhật không?",
    "Không nên chỉ vì chưa có mốc mới. Hãy xác minh vận đơn hiện tại trước để tránh tạo hai yêu cầu cho cùng một kiện hàng.",
  ],
] as const;

export default async function TrackingPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string | string[] }>;
}) {
  const { code } = await searchParams;
  const initialCode = typeof code === "string" ? code : "";

  return (
    <>
      <header className="border-b bg-surface-subtle py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-black tracking-[0.16em] text-primary uppercase">
              Theo dõi minh bạch
            </p>
            <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-5xl">
              Vận đơn của bạn đang ở đâu?
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              Nhập mã PAVEX để xem các mốc đã được hệ thống ghi nhận. Sau phần tra cứu là hướng dẫn đọc hành trình để bạn biết mốc nào quan trọng và khi nào cần hỗ trợ.
            </p>
          </div>
        </Container>
      </header>

      <MarketingPageCarousel page="tracking" />

      <section className="border-b bg-surface-subtle py-12 sm:py-16">
        <Container>
          <div className="mx-auto max-w-5xl">
            <TrackingExperience initialCode={initialCode} />
          </div>
        </Container>
      </section>

      <ContentSection
        eyebrow="Đọc lịch sử vận đơn"
        title="Một trạng thái có ý nghĩa hơn khi đặt cạnh mốc trước và sau nó"
        description="Trang tra cứu là lịch sử sự kiện, không phải bản đồ định vị theo từng phút. Ba bước dưới đây giúp tránh hiểu nhầm khi chưa có mốc mới."
      >
        <StepList steps={readingSteps} />
      </ContentSection>

      <ContentSection
        muted
        title="Ba nhóm trạng thái bạn thường cần phân biệt"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={ScanLineIcon}
            title="Tiếp nhận"
            description="Cho biết yêu cầu hoặc kiện đã bước vào giai đoạn đầu của hành trình. Nếu mới tạo vận đơn nhưng chưa bàn giao, dữ liệu khai thác vật lý có thể chưa xuất hiện."
          />
          <InfoCard
            icon={MapPinnedIcon}
            title="Trung chuyển"
            description="Kiện đang được phân loại, gom tuyến hoặc di chuyển giữa các điểm khai thác. Khoảng thời gian giữa hai hub có thể chưa phát sinh mốc mới."
          />
          <InfoCard
            icon={PackageSearchIcon}
            title="Phân phối"
            description="Kiện đã đến khu vực nhận và đang được sắp xếp cho chặng cuối, giao lại, hoàn hoặc cập nhật kết quả giao nhận."
          />
        </div>
      </ContentSection>

      <ContentSection
        title="Khi chưa thấy cập nhật mới, kiểm tra bốn thứ trước khi mở yêu cầu"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard
            icon={RefreshCwIcon}
            title="Đúng mã và đúng phạm vi"
            description="Đối chiếu mã từ nhãn hoặc nguồn tạo vận đơn; với vận đơn nhiều kiện, xác định bạn đang xem toàn vận đơn hay một kiện cụ thể."
          />
          <InfoCard
            icon={Clock3Icon}
            title="Thời điểm bàn giao thực tế"
            description="Một vận đơn vừa được tạo khác với kiện đã bàn giao. Xác nhận thời điểm kiện thật sự rời người gửi trước khi đánh giá độ trễ."
          />
          <InfoCard
            icon={MapPinnedIcon}
            title="Mốc gần nhất"
            description="Ghi lại mốc cuối cùng, thời gian và vị trí nếu có để yêu cầu hỗ trợ có đủ dữ liệu ngay từ đầu."
          />
          <InfoCard
            icon={CircleHelpIcon}
            title="Dấu hiệu cần phối hợp"
            description="Nếu có thông báo về địa chỉ, người nhận hoặc hành trình vượt đáng kể thời gian dự kiến, hãy dùng kênh hỗ trợ thay vì chỉ làm mới trang."
            tone="accent"
          />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/blog/cach-doc-hanh-trinh-ma-van-don-pavex" className={buttonVariants({ variant: "outline" })}>
            Cách đọc hành trình chi tiết
          </Link>
          <Link href="/blog/vi-sao-trang-thai-van-don-chua-cap-nhat" className={buttonVariants({ variant: "outline" })}>
            Khi trạng thái chưa cập nhật
          </Link>
        </div>
      </ContentSection>

      <ContentSection muted title="Câu hỏi thường gặp về tra cứu">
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

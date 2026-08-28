import {
  CameraIcon,
  FileCheckIcon,
  PackageOpenIcon,
  ScanLineIcon,
  ShieldCheckIcon,
  TimerResetIcon,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { BasicRequestForm } from "@/features/content/components/basic-request-form";
import {
  ContentCta,
  ContentSection,
  InfoCard,
  PageHero,
  StepList,
} from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Khiếu nại và bồi thường",
  description:
    "Hướng dẫn ghi nhận sự việc, giữ bằng chứng, chuẩn bị chứng từ và gửi yêu cầu đối soát vận đơn Pavex.",
  path: "/claims",
  keywords: [
    "khiếu nại giao hàng",
    "bồi thường vận chuyển",
    "hồ sơ khiếu nại vận đơn",
    "đối soát giao hàng",
  ],
});

const steps = [
  {
    title: "Ghi nhận sự việc",
    description:
      "Giữ nguyên bao bì, chụp toàn bộ các mặt kiện, nhãn vận đơn và tình trạng sản phẩm ngay khi phát hiện vấn đề.",
  },
  {
    title: "Chuẩn bị hồ sơ",
    description:
      "Cung cấp mã vận đơn, mô tả có mốc thời gian, chứng từ giá trị và bằng chứng đóng gói hoặc bàn giao nếu có.",
  },
  {
    title: "Đối soát dữ liệu",
    description:
      "Hành trình, dữ liệu cân đo, mốc ghi nhận và bằng chứng của các bên được xem cùng nhau để xác định bối cảnh sự việc.",
  },
  {
    title: "Nhận kết quả xử lý",
    description:
      "Kết quả cần nêu căn cứ áp dụng và hướng xử lý phù hợp với hồ sơ, điều khoản dịch vụ và phạm vi trách nhiệm thực tế.",
  },
] as const;

const evidenceChecklist = [
  "Ảnh toàn bộ mặt ngoài của kiện, không chỉ chụp riêng vị trí hư hỏng.",
  "Ảnh nhãn PAVEX đủ để liên kết bằng chứng với đúng vận đơn hoặc kiện.",
  "Ảnh lớp bảo vệ và cách cố định bên trong nếu vấn đề liên quan tình trạng hàng hóa.",
  "Chứng từ thể hiện mặt hàng và giá trị có căn cứ, không chỉ một con số rời rạc.",
  "Mốc thời gian phát hiện và thông tin bàn giao hoặc tra cứu gần nhất.",
] as const;

export default function ClaimsPage() {
  return (
    <>
      <PageHero
        eyebrow="Đối soát minh bạch"
        title="Khiếu nại bắt đầu từ bằng chứng đầy đủ"
        description="Quy trình áp dụng khi cần đối soát giao nhận, cước phí, mất mát hoặc hư hỏng. Kết quả không nên dựa trên một ảnh hoặc một trạng thái riêng lẻ mà cần đặt các nguồn dữ liệu trong cùng bối cảnh."
      />
      <MarketingPageCarousel page="claims" />

      <ContentSection
        title="Quy trình xử lý"
        description="Chuẩn bị hồ sơ theo thứ tự giúp hạn chế việc phải bổ sung nhiều lần và giữ được dữ liệu gần thời điểm phát hiện nhất."
      >
        <StepList steps={steps} />
      </ContentSection>

      <ContentSection muted title="Hồ sơ nên chuẩn bị">
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={PackageOpenIcon}
            title="Thông tin vận đơn"
            description="Mã PAVEX, kiện liên quan nếu có nhiều kiện, người gửi, người nhận và thời điểm bạn phát hiện vấn đề."
          />
          <InfoCard
            icon={CameraIcon}
            title="Hình ảnh có ngữ cảnh"
            description="Ảnh hàng hóa, bao bì ngoài, lớp chèn lót, nhãn và vị trí vấn đề ở cả góc rộng lẫn cận cảnh."
          />
          <InfoCard
            icon={FileCheckIcon}
            title="Chứng từ giá trị"
            description="Hóa đơn, phiếu mua hoặc tài liệu phù hợp giúp nhận diện mặt hàng và giá trị có căn cứ để đối chiếu."
          />
        </div>
        <p className="mt-6 rounded-2xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
          Không tự ý tiêu hủy bao bì hoặc chỉnh sửa nhãn trước khi hoàn tất ghi nhận. Giá trị khai báo hoặc COD không tự động đồng nghĩa với mức bồi thường tương ứng.
        </p>
      </ContentSection>

      <ContentSection
        title="Một bộ ảnh tốt cần trả lời được: đây là kiện nào, tình trạng gì và ở đâu"
      >
        <ul className="grid gap-3 md:grid-cols-2">
          {evidenceChecklist.map((item) => (
            <li key={item} className="flex items-start gap-3 rounded-2xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
              <CameraIcon className="mt-1 size-5 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection muted title="Cách dữ liệu được đối chiếu">
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={ScanLineIcon}
            title="Mốc hành trình"
            description="Các sự kiện đã được ghi nhận giúp xác định kiện ở giai đoạn nào khi vấn đề được phát hiện hoặc báo cáo."
          />
          <InfoCard
            icon={TimerResetIcon}
            title="Thời điểm và trình tự"
            description="Ảnh và mô tả có thời điểm rõ giúp đặt sự việc vào đúng thứ tự thay vì chỉ so sánh trạng thái cuối cùng."
          />
          <InfoCard
            icon={ShieldCheckIcon}
            title="Điều khoản và trách nhiệm"
            description="Phương án xử lý phải dựa trên hồ sơ thực tế cùng điều khoản dịch vụ áp dụng, không chỉ dựa vào giá trị mong muốn."
          />
        </div>
        <div className="mt-7">
          <Link href="/blog/ho-so-khieu-nai-van-don-day-du" className={buttonVariants({ variant: "outline" })}>
            Đọc checklist hồ sơ chi tiết
          </Link>
        </div>
      </ContentSection>

      <ContentSection eyebrow="Biểu mẫu" title="Chuẩn bị hồ sơ khiếu nại">
        <BasicRequestForm kind="claim" />
      </ContentSection>

      <ContentCta
        title="Cần kiểm tra trạng thái trước?"
        description="Tra cứu mốc hành trình gần nhất bằng mã vận đơn trước khi gửi hồ sơ để nội dung có đủ ngữ cảnh."
        href="/tracking"
        label="Tra cứu vận đơn"
      />
    </>
  );
}

import {
  CircleUserRoundIcon,
  ClipboardListIcon,
  FileTextIcon,
  MessageSquareTextIcon,
  PackageSearchIcon,
  ShieldCheckIcon,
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
  title: "Liên hệ Pavex",
  description:
    "Gửi yêu cầu hỗ trợ Pavex về tài khoản, báo giá, vận đơn, giao nhận hoặc đối soát với hướng dẫn chuẩn bị thông tin trước khi liên hệ.",
  path: "/contact",
  keywords: ["liên hệ Pavex", "hỗ trợ giao hàng", "hỗ trợ vận đơn"],
});

const steps = [
  {
    title: "Chuẩn bị mã tham chiếu",
    description:
      "Nếu yêu cầu liên quan đến giao nhận, hãy cung cấp đúng mã PAVEX; với tài khoản, chỉ dùng dữ liệu nhận diện cần thiết và không gửi bí mật đăng nhập.",
  },
  {
    title: "Mô tả tình huống có mốc thời gian",
    description:
      "Nêu điều bạn mong đợi, điều đang xảy ra và thời điểm phát hiện để đội ngũ hỗ trợ có thể xác định dữ liệu cần kiểm tra.",
  },
  {
    title: "Đính kèm bằng chứng phù hợp",
    description:
      "Giữ ảnh bao bì, hàng hóa, nhãn vận đơn hoặc chứng từ khi vấn đề cần đối soát; không gửi dữ liệu nhạy cảm không liên quan."
  },
] as const;

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Liên hệ Pavex"
        title="Gửi đúng thông tin, xử lý nhanh hơn"
        description="Chọn đúng chủ đề, cung cấp mã liên quan khi có và mô tả rõ tình huống. Một yêu cầu có đủ bối cảnh giúp giảm thời gian phải hỏi lại những dữ liệu cơ bản."
      />
      <MarketingPageCarousel page="contact" />

      <ContentSection title="Chọn đúng nơi bắt đầu">
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={CircleUserRoundIcon}
            title="Tài khoản và hồ sơ"
            description="Dùng khi gặp vấn đề xác thực email, đăng nhập, thông tin cá nhân hoặc truy cập khu vực tài khoản."
          />
          <InfoCard
            icon={MessageSquareTextIcon}
            title="Hành trình vận đơn"
            description="Tra cứu mã trước để xác định mốc cập nhật gần nhất rồi cung cấp chính mốc đó khi cần hỗ trợ."
          />
          <InfoCard
            icon={ClipboardListIcon}
            title="Khiếu nại và đối soát"
            description="Dùng quy trình khiếu nại khi cần xem xét tình trạng hàng hóa, giao nhận, mất mát hoặc cước phí có bằng chứng."
          />
        </div>
      </ContentSection>

      <ContentSection muted title="Thông tin cần có trong một yêu cầu">
        <StepList steps={steps} />
      </ContentSection>

      <ContentSection
        title="Những dữ liệu giúp yêu cầu được phân loại đúng ngay từ đầu"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard
            icon={PackageSearchIcon}
            title="Mã PAVEX"
            description="Dùng cho yêu cầu liên quan vận đơn, kiện hàng, trạng thái hoặc giao nhận."
          />
          <InfoCard
            icon={FileTextIcon}
            title="Nội dung cụ thể"
            description="Một câu mô tả rõ điều sai khác hữu ích hơn nhiều đoạn chung chung không có trạng thái mong đợi."
          />
          <InfoCard
            icon={ClipboardListIcon}
            title="Dữ liệu đối chiếu"
            description="Ảnh và chứng từ chỉ cần khi liên quan; hãy giữ chúng cùng mã vận đơn để dễ tìm lại."
          />
          <InfoCard
            icon={ShieldCheckIcon}
            title="Không gửi thông tin bí mật"
            description="Không gửi password, OTP, mã xác thực hoặc liên kết đặt lại mật khẩu qua nội dung liên hệ."
            tone="accent"
          />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/support" className={buttonVariants({ variant: "outline" })}>
            Xem Trung tâm hỗ trợ
          </Link>
          <Link href="/tracking" className={buttonVariants({ variant: "outline" })}>
            Tra cứu trước khi liên hệ
          </Link>
        </div>
      </ContentSection>

      <ContentSection muted eyebrow="Biểu mẫu" title="Gửi yêu cầu liên hệ">
        <BasicRequestForm kind="contact" />
      </ContentSection>

      <ContentCta
        title="Yêu cầu liên quan đến mất mát hoặc hư hỏng?"
        description="Xem trước phạm vi hồ sơ và bằng chứng nên giữ để tránh thiếu dữ liệu quan trọng khi đối soát."
        href="/claims"
        label="Xem quy trình khiếu nại"
      />
    </>
  );
}

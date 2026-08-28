import type { Metadata } from "next";
import {
  BanIcon,
  CircleHelpIcon,
  FileWarningIcon,
  ShieldAlertIcon,
  TriangleAlertIcon,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  ContentCta,
  ContentSection,
  InfoCard,
  PageHero,
  StepList,
} from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Hàng cấm và hạn chế vận chuyển",
  description:
    "Hướng dẫn kiểm tra nhóm hàng không được tiếp nhận hoặc cần xác nhận điều kiện riêng trước khi tạo vận đơn Pavex.",
  path: "/prohibited",
  keywords: [
    "hàng cấm gửi",
    "hàng hạn chế vận chuyển",
    "điều kiện gửi hàng",
    "quy định vận chuyển",
  ],
});

const checkSteps = [
  {
    title: "Mô tả đúng mặt hàng",
    description:
      "Dùng tên đủ cụ thể để nhận diện sản phẩm và mục đích sử dụng, tránh các mô tả quá chung khiến điều kiện tiếp nhận bị hiểu sai."
  },
  {
    title: "Kiểm tra yêu cầu riêng",
    description:
      "Xác minh mặt hàng có cần hồ sơ, điều kiện bảo quản, bao bì hoặc tuyến chuyên biệt trước khi tạo vận đơn hay không."
  },
  {
    title: "Hỏi trước khi chưa chắc chắn",
    description:
      "Không tự suy đoán một mặt hàng sẽ được chấp nhận. Gửi thông tin cần thiết cho hỗ trợ trước khi đóng gói hoặc bàn giao."
  },
] as const;

export default function ProhibitedPage() {
  return (
    <>
      <PageHero
        eyebrow="Quy định vận chuyển"
        title="Kiểm tra hàng hóa trước khi gửi"
        description="Người gửi chịu trách nhiệm khai báo trung thực và tuân thủ quy định áp dụng. Pavex có thể từ chối hoặc dừng xử lý khi hàng hóa không phù hợp với pháp luật, chính sách dịch vụ hoặc điều kiện an toàn của tuyến."
      />
      <MarketingPageCarousel page="prohibited" />

      <ContentSection
        title="Những nhóm không được tiếp nhận"
        description="Phần này chỉ là hướng dẫn an toàn ở mức tổng quát và không thay thế quy định pháp luật hoặc chính sách dịch vụ chính thức."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={BanIcon}
            title="Hàng hóa bị pháp luật cấm"
            description="Các vật phẩm hoặc nội dung không được phép lưu hành, sở hữu hoặc vận chuyển theo quy định áp dụng sẽ không được tiếp nhận."
            tone="danger"
          />
          <InfoCard
            icon={ShieldAlertIcon}
            title="Hàng gây rủi ro nghiêm trọng"
            description="Các vật phẩm có thể gây nguy hiểm cho con người, phương tiện, môi trường hoặc các kiện hàng khác không được xử lý như kiện thông thường."
            tone="danger"
          />
          <InfoCard
            icon={FileWarningIcon}
            title="Hàng thiếu điều kiện bắt buộc"
            description="Mặt hàng cần giấy tờ hoặc quy trình chuyên biệt nhưng không đáp ứng điều kiện áp dụng có thể bị từ chối tiếp nhận."
            tone="danger"
          />
        </div>
      </ContentSection>

      <ContentSection
        muted
        title="Nhóm cần xác nhận điều kiện trước khi gửi"
        description="Một số mặt hàng có thể chỉ được tiếp nhận khi đáp ứng điều kiện riêng. Không nên tự áp dụng hướng dẫn đóng gói thông thường cho nhóm này."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard
            icon={TriangleAlertIcon}
            title="Hàng có yêu cầu an toàn hoặc bảo quản"
            description="Nếu sản phẩm có đặc tính cần xử lý, bảo quản hoặc vận chuyển chuyên biệt, hãy xác minh điều kiện tiếp nhận cho đúng tuyến và dịch vụ trước."
            tone="accent"
          />
          <InfoCard
            icon={FileWarningIcon}
            title="Hàng cần chứng từ hoặc kiểm soát riêng"
            description="Một số nhóm hàng có thể cần hồ sơ, giới hạn tuyến hoặc xác nhận bổ sung trước khi được tiếp nhận."
            tone="accent"
          />
        </div>
        <p className="mt-6 rounded-2xl border border-brand-accent/30 bg-brand-accent/10 p-5 text-sm leading-7 text-foreground">
          Khi chưa chắc chắn, hãy dừng ở bước xác minh. Website không nên được dùng để suy đoán rằng một mặt hàng đặc biệt chắc chắn có thể gửi chỉ vì không thấy tên nó trong danh sách ví dụ.
        </p>
      </ContentSection>

      <ContentSection title="Ba bước kiểm tra trước khi tạo vận đơn">
        <StepList steps={checkSteps} />
      </ContentSection>

      <ContentSection
        muted
        title="Thông tin nên cung cấp khi cần xác minh"
        description="Chỉ cung cấp dữ liệu đủ để nhận diện mặt hàng và điều kiện dịch vụ; không cần gửi thông tin cá nhân hoặc bí mật tài khoản không liên quan."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={CircleHelpIcon}
            title="Tên và mô tả sản phẩm"
            description="Mô tả bản chất hàng hóa đủ rõ để bộ phận hỗ trợ biết bạn đang hỏi về loại sản phẩm nào."
          />
          <InfoCard
            icon={FileWarningIcon}
            title="Yêu cầu bảo quản hoặc hồ sơ"
            description="Nêu nếu sản phẩm có hướng dẫn vận chuyển, bảo quản hoặc giấy tờ chuyên biệt từ nhà sản xuất hoặc quy định áp dụng."
          />
          <InfoCard
            icon={ShieldAlertIcon}
            title="Tuyến và dịch vụ dự kiến"
            description="Điều kiện có thể khác theo tuyến hoặc dịch vụ, vì vậy hãy cung cấp bối cảnh dự kiến thay vì hỏi một câu hoàn toàn chung chung."
          />
        </div>
        <div className="mt-7">
          <Link href="/blog/hang-cam-va-hang-co-dieu-kien" className={buttonVariants({ variant: "outline" })}>
            Đọc cách phân biệt hàng cấm và hàng có điều kiện
          </Link>
        </div>
      </ContentSection>

      <ContentCta
        title="Bạn chưa chắc kiện hàng có được chấp nhận?"
        description="Liên hệ hỗ trợ với mô tả mặt hàng và tuyến dự kiến trước khi tạo vận đơn hoặc bàn giao."
        href="/contact"
        label="Liên hệ hỗ trợ"
      />
    </>
  );
}

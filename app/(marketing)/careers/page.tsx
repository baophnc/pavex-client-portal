import {
  BlocksIcon,
  CompassIcon,
  HeartHandshakeIcon,
  RouteIcon,
  SearchCheckIcon,
  SparklesIcon,
  UsersRoundIcon,
} from "lucide-react";

import { BasicRequestForm } from "@/features/content/components/basic-request-form";
import {
  ContentSection,
  InfoCard,
  PageHero,
  StepList,
} from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Tuyển dụng",
  description:
    "Khám phá cách Pavex làm sản phẩm giao vận, những nhóm công việc có thể tham gia và cách để lại thông tin khi chưa có vị trí tuyển dụng chính thức.",
  path: "/careers",
  keywords: [
    "tuyển dụng logistics",
    "việc làm giao vận",
    "việc làm công nghệ logistics",
    "Pavex careers",
  ],
});

const collaborationSteps = [
  {
    title: "Hiểu vấn đề thật",
    description:
      "Bắt đầu từ hành trình của người gửi, người nhận và dữ liệu vận hành thay vì giả định tính năng chỉ từ giao diện."
  },
  {
    title: "Thu nhỏ thành phạm vi rõ",
    description:
      "Xác định dữ liệu, quyền truy cập, trạng thái và tiêu chí hoàn thành trước khi mở rộng giải pháp."
  },
  {
    title: "Đo lại bằng kết quả",
    description:
      "Xem phản hồi, lỗi, dữ liệu sử dụng và rủi ro vận hành để quyết định bước tiếp theo có thực sự tạo giá trị hay không."
  },
] as const;

export default function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="Cùng xây Pavex"
        title="Giải bài toán giao vận bằng sản phẩm, dữ liệu và vận hành"
        description="Pavex tập trung vào những vấn đề có nhiều trạng thái, nhiều bên tham gia và yêu cầu dữ liệu phải nhất quán từ lúc tạo vận đơn đến khi đối soát. Chúng tôi tìm người thích biến sự phức tạp đó thành trải nghiệm rõ ràng."
      />
      <MarketingPageCarousel page="careers" />

      <ContentSection
        title="Cách chúng tôi làm việc"
        description="Mỗi quyết định nên có một lý do có thể giải thích bằng luồng người dùng, dữ liệu hoặc rủi ro vận hành."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={RouteIcon}
            title="Bắt đầu từ luồng thực tế"
            description="Mỗi tính năng cần phản ánh đúng vận đơn, kiện hàng, mạng lưới và trách nhiệm của từng vai trò thay vì tạo một luồng chỉ đẹp trên mockup."
          />
          <InfoCard
            icon={BlocksIcon}
            title="Xây theo mô-đun"
            description="Ranh giới rõ giữa identity, vận đơn, mạng lưới, cước phí và các miền khác giúp thay đổi một phần mà không kéo cả hệ thống đi theo."
          />
          <InfoCard
            icon={HeartHandshakeIcon}
            title="Phản hồi thẳng và có căn cứ"
            description="Trao đổi tập trung vào dữ liệu, trade-off, rủi ro và trải nghiệm người dùng thay vì bảo vệ ý tưởng chỉ vì đó là ý tưởng của mình."
          />
        </div>
      </ContentSection>

      <ContentSection muted title="Một vòng làm việc điển hình">
        <StepList steps={collaborationSteps} />
      </ContentSection>

      <ContentSection
        title="Những nhóm năng lực phù hợp với bài toán Pavex"
        description="Danh sách này mô tả loại vấn đề chúng tôi quan tâm, không đồng nghĩa đang có vị trí tuyển dụng mở ở từng nhóm."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard
            icon={CompassIcon}
            title="Product & UX"
            description="Biến quy trình nhiều trạng thái thành luồng dễ hiểu, viết nội dung rõ và thiết kế giao diện phản ánh đúng dữ liệu backend."
          />
          <InfoCard
            icon={BlocksIcon}
            title="Engineering"
            description="Xây hệ thống mô-đun, API rõ contract, xử lý concurrency và giữ ranh giới giữa các miền nghiệp vụ khi sản phẩm lớn lên."
          />
          <InfoCard
            icon={SearchCheckIcon}
            title="Quality & Data"
            description="Tìm lỗi ở các đường biên, kiểm tra invariant và dùng dữ liệu để nhận ra điểm người dùng hoặc quy trình đang gặp ma sát."
          />
          <InfoCard
            icon={UsersRoundIcon}
            title="Customer Experience"
            description="Biến phản hồi và tình huống hỗ trợ thành insight có cấu trúc để sản phẩm giảm dần những vấn đề phải xử lý thủ công."
          />
        </div>
      </ContentSection>

      <ContentSection muted title="Vị trí đang tuyển">
        <div className="mx-auto max-w-2xl rounded-3xl border border-dashed bg-card p-8 text-center sm:p-12">
          <SparklesIcon className="mx-auto size-9 text-primary" />
          <h2 className="mt-5 font-heading text-2xl font-black">
            Chưa có vị trí được công bố
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Danh sách sẽ được cập nhật khi có nhu cầu tuyển dụng chính thức. Pavex không đăng một chức danh, mức đãi ngộ hoặc thông tin liên hệ chưa được xác minh chỉ để làm trang tuyển dụng trông đầy hơn.
          </p>
        </div>
      </ContentSection>

      <ContentSection
        eyebrow="Kết nối cùng Pavex"
        title="Để lại thông tin cho cơ hội phù hợp"
        description="Bạn có thể giới thiệu ngắn về năng lực, loại bài toán muốn giải và cách liên hệ. Đây không phải cam kết tuyển dụng hoặc lời mời phỏng vấn."
      >
        <BasicRequestForm kind="career" />
      </ContentSection>
    </>
  );
}

import {
  BoxesIcon,
  GitBranchIcon,
  MapPinnedIcon,
  PackageCheckIcon,
  ScanLineIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react";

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
  title: "Về Pavex",
  description:
    "Tìm hiểu cách Pavex tổ chức trải nghiệm giao vận quanh vận đơn, kiện hàng, báo giá, trạng thái và mạng lưới trung tâm khai thác.",
  path: "/about",
  keywords: [
    "về Pavex",
    "nền tảng giao vận",
    "quản lý vận đơn",
    "mạng lưới logistics",
  ],
});

const journey = [
  {
    title: "Khai báo dữ liệu đầu vào",
    description:
      "Người gửi cung cấp địa chỉ, dịch vụ, số kiện, cân đo, COD và thông tin cần thiết trước khi xác nhận vận đơn.",
  },
  {
    title: "Tổ chức hành trình khai thác",
    description:
      "Vận đơn được liên kết với kiện hàng và mạng lưới hub để các mốc tiếp nhận, trung chuyển và phân phối có cùng ngữ cảnh.",
  },
  {
    title: "Theo dõi và đối soát",
    description:
      "Người dùng tra cứu lịch sử, xem dữ liệu liên quan và sử dụng cùng mã vận đơn khi cần hỗ trợ hoặc đối soát.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Về Pavex"
        title="Một nền tảng giao vận được xây từ hành trình thực tế"
        description="Pavex tổ chức trải nghiệm quanh một nguồn dữ liệu vận đơn nhất quán: người gửi khai báo rõ, hệ thống theo dõi từng kiện và người dùng có đủ ngữ cảnh để hiểu điều gì đang xảy ra trong hành trình."
      />
      <MarketingPageCarousel page="about" />

      <ContentSection
        eyebrow="Bài toán chúng tôi tập trung"
        title="Biến một hành trình nhiều bước thành dữ liệu có thể hiểu và kiểm tra"
        description="Giao vận không chỉ là đưa một thùng hàng từ A đến B. Mỗi vận đơn còn có địa chỉ, số kiện, cân đo, dịch vụ, trạng thái và những lần bàn giao cần được kết nối đúng với nhau."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard
            icon={ScanLineIcon}
            title="Trạng thái có căn cứ"
            description="Mỗi mốc hành trình nên gắn với hoạt động được hệ thống ghi nhận thay vì những thông báo chung chung không cho biết bước nào vừa xảy ra."
          />
          <InfoCard
            icon={PackageCheckIcon}
            title="Kiện hàng là đơn vị cốt lõi"
            description="Một vận đơn có thể gồm nhiều kiện; từng kiện giữ dữ liệu cân đo và thông tin cần thiết để báo giá, khai thác và đối chiếu."
          />
          <InfoCard
            icon={MapPinnedIcon}
            title="Địa chỉ gắn với mạng lưới"
            description="Địa chỉ gửi và nhận không chỉ phục vụ hiển thị; chúng là dữ liệu nền để xác định vùng phục vụ và hành trình phù hợp."
          />
          <InfoCard
            icon={UsersRoundIcon}
            title="Trải nghiệm theo đúng vai trò"
            description="Customer và Merchant dùng cùng ngôn ngữ vận đơn nhưng giao diện chỉ hiển thị chức năng phù hợp với nhu cầu và quyền truy cập của tài khoản."
          />
        </div>
      </ContentSection>

      <ContentSection
        muted
        eyebrow="Một nguồn dữ liệu xuyên suốt"
        title="Từ báo giá đến tra cứu, cùng một vận đơn được dùng làm điểm tham chiếu"
      >
        <StepList steps={journey} />
      </ContentSection>

      <ContentSection
        title="Mạng lưới theo tầng, không gắn cứng vào một tuyến duy nhất"
        description="Pavex mô hình hóa hub để có thể tổ chức điểm gửi, điểm nhận và chặng trung chuyển theo khu vực thay vì giả định mọi đơn hàng đi qua cùng một lộ trình."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard
            icon={MapPinnedIcon}
            title="Hub địa phương và tỉnh/thành"
            description="Phục vụ việc tiếp nhận, phân loại và phân phối trong phạm vi phù hợp với vùng hoạt động của mạng lưới."
          />
          <InfoCard
            icon={GitBranchIcon}
            title="Hub tổng vùng và trung chuyển"
            description="Hỗ trợ kết nối các tuyến liên vùng khi vận đơn cần được gom và chuyển tiếp trước khi đến khu vực nhận."
            tone="accent"
          />
        </div>
      </ContentSection>

      <ContentSection
        muted
        eyebrow="Nguyên tắc sản phẩm"
        title="Những lựa chọn giúp trải nghiệm bền vững khi hệ thống lớn lên"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={BoxesIcon}
            title="Dữ liệu trước, giao diện sau"
            description="Tính năng được xây quanh dữ liệu thật của vận đơn và kiện hàng để giao diện không tạo ra một trạng thái mà backend không thể giải thích."
          />
          <InfoCard
            icon={ShieldCheckIcon}
            title="Quyền truy cập rõ ràng"
            description="Tài khoản chỉ được dùng đúng trải nghiệm dành cho vai trò phù hợp; các chức năng quản trị được tách khỏi website Customer và Merchant."
          />
          <InfoCard
            icon={ScanLineIcon}
            title="Đối soát bằng dấu vết"
            description="Khi phát sinh vấn đề, mã vận đơn, mốc hành trình và dữ liệu liên quan là nền để hỗ trợ thay vì chỉ dựa vào mô tả bằng lời."
          />
        </div>
      </ContentSection>

      <ContentCta
        title="Trải nghiệm hành trình Pavex"
        description="Ước tính cước, tạo vận đơn nhiều kiện và theo dõi các mốc từ cùng một tài khoản."
        href="/shipments/new"
        label="Tạo vận đơn"
      />
    </>
  );
}

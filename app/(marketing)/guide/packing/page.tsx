import type { Metadata } from "next";
import {
  BoxIcon,
  CameraIcon,
  CircleCheckIcon,
  PackageCheckIcon,
  ScaleIcon,
  ShieldCheckIcon,
  TagsIcon,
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
  title: "Hướng dẫn đóng gói",
  description:
    "Hướng dẫn đóng gói kiện hàng từ chọn thùng, chèn lót, niêm phong, cân đo đến đặt nhãn và kiểm tra trước khi bàn giao cho Pavex.",
  path: "/guide/packing",
  keywords: [
    "cách đóng gói hàng",
    "đóng gói kiện hàng an toàn",
    "cách dán nhãn vận đơn",
    "checklist gửi hàng",
  ],
});

const steps = [
  {
    title: "Chọn bao bì phù hợp",
    description:
      "Dùng thùng còn nguyên vẹn, vừa kích thước hàng và chịu được trọng lượng thực tế của kiện sau khi đóng gói.",
  },
  {
    title: "Cố định bên trong",
    description:
      "Bọc riêng từng món, lấp khoảng trống cần thiết và ngăn sản phẩm dịch chuyển khi kiện rung, xoay hoặc đổi hướng.",
  },
  {
    title: "Niêm phong và ghi nhãn",
    description:
      "Dán kín các mép, loại bỏ nhãn cũ và đặt nhãn vận đơn trên một mặt phẳng dễ quan sát và quét.",
  },
] as const;

const finalChecklist = [
  "Số kiện thực tế khớp với số kiện trên vận đơn.",
  "Cân nặng và kích thước được đo sau khi đóng gói hoàn chỉnh.",
  "Không còn khoảng trống lớn khiến hàng dịch chuyển tự do trong thùng.",
  "Nhãn đúng kiện, không gấp qua cạnh và không bị che phần mã cần quét.",
  "Nhãn hoặc mã vận chuyển cũ đã được gỡ hoặc che hoàn toàn.",
  "Địa chỉ và số điện thoại người nhận đã được đọc lại trước khi bàn giao.",
] as const;

export default function PackingGuidePage() {
  return (
    <>
      <PageHero
        eyebrow="An toàn kiện hàng"
        title="Đóng gói đúng ngay từ đầu"
        description="Bao bì phù hợp không chỉ bảo vệ hàng hóa. Nó còn giúp cân đo sát thực tế, giữ nhãn dễ quét và tạo bằng chứng rõ ràng nếu sau này cần đối soát tình trạng bàn giao."
      />
      <MarketingPageCarousel page="packing" />

      <ContentSection
        title="Quy trình ba bước"
        description="Áp dụng cho mọi kiện trước khi bàn giao cho nhân viên lấy hàng hoặc điểm tiếp nhận phù hợp."
      >
        <StepList steps={steps} />
      </ContentSection>

      <ContentSection
        muted
        title="Kiểm tra theo đặc tính hàng hóa"
        description="Mục tiêu là giữ sản phẩm ổn định, không để các món va trực tiếp vào nhau và chọn bao bì ngoài phù hợp với trọng lượng thực tế."
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            icon={BoxIcon}
            title="Hàng dễ vỡ"
            description="Bọc riêng từng sản phẩm, dùng vật liệu đệm ở các phía và tránh để bề mặt dễ vỡ chạm trực tiếp vào thành thùng."
          />
          <InfoCard
            icon={ShieldCheckIcon}
            title="Hàng cần chống rò rỉ"
            description="Đảm bảo bao bì trong được đóng kín và có lớp bảo vệ phù hợp để sự cố bên trong không ảnh hưởng các kiện khác."
          />
          <InfoCard
            icon={ScaleIcon}
            title="Hàng nặng"
            description="Chọn thùng chịu lực phù hợp, gia cố phần đáy khi cần và khai báo đúng cân nặng để tránh dữ liệu bàn giao khác báo giá."
          />
          <InfoCard
            icon={PackageCheckIcon}
            title="Nhiều món trong một kiện"
            description="Bọc riêng, phân bổ trọng lượng đều và dùng vách hoặc vật liệu chèn để các món không va trực tiếp vào nhau."
          />
          <InfoCard
            icon={CircleCheckIcon}
            title="Tài liệu và vật phẳng"
            description="Giữ bề mặt phẳng, chống ẩm phù hợp và tránh để góc tài liệu bị gập hoặc chạm trực tiếp vào vật cứng."
          />
          <InfoCard
            icon={TriangleAlertIcon}
            title="Hàng có điều kiện"
            description="Nếu mặt hàng cần quy trình tiếp nhận riêng, hãy kiểm tra điều kiện trước khi hoàn tất đóng gói thay vì chỉ dựa vào bao bì."
            tone="accent"
          />
        </div>
      </ContentSection>

      <ContentSection
        title="Cân đo đúng sau khi đã đóng gói"
        description="Báo giá sát hơn khi số liệu trên hệ thống giống kiện vật lý được bàn giao."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={ScaleIcon}
            title="Cân cả bao bì"
            description="Hộp, túi, vật liệu chèn và phụ kiện đi cùng đều là một phần trọng lượng thực tế của kiện."
          />
          <InfoCard
            icon={BoxIcon}
            title="Đo ở điểm lớn nhất"
            description="Nếu thùng bị phồng hoặc có phần nhô ra, số đo cần phản ánh kích thước thật mà kiện chiếm khi xếp dỡ."
          />
          <InfoCard
            icon={PackageCheckIcon}
            title="Tách dữ liệu từng kiện"
            description="Với nhiều thùng, nhập cân nặng và kích thước riêng cho từng kiện thay vì cộng thành một bộ số đo không có thật."
          />
        </div>
        <div className="mt-7">
          <Link href="/blog/trong-luong-quy-doi-va-cach-tinh-cuoc" className={buttonVariants({ variant: "outline" })}>
            Hiểu trọng lượng quy đổi
          </Link>
        </div>
      </ContentSection>

      <ContentSection muted title="Nhãn và bằng chứng bàn giao cũng là một phần của đóng gói">
        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard
            icon={TagsIcon}
            title="Một nhãn rõ ràng cho đúng kiện"
            description="Đặt nhãn ở mặt phẳng, không gấp qua cạnh và loại bỏ thông tin vận chuyển cũ để tránh có nhiều mã nhận diện trên một thùng."
          />
          <InfoCard
            icon={CameraIcon}
            title="Chụp tình trạng khi cần đối chiếu"
            description="Ảnh kiện sau khi niêm phong và ảnh lớp bảo vệ của hàng dễ hư hỏng có thể giúp người gửi đối chiếu tình trạng tại thời điểm bàn giao."
          />
        </div>
      </ContentSection>

      <ContentSection title="Checklist 60 giây trước khi bàn giao">
        <ul className="grid gap-3 md:grid-cols-2">
          {finalChecklist.map((item) => (
            <li key={item} className="flex items-start gap-3 rounded-2xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
              <CircleCheckIcon className="mt-1 size-5 shrink-0 text-primary" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-7">
          <Link href="/blog/chuan-bi-kien-hang-truoc-khi-ban-giao" className={buttonVariants({ variant: "outline" })}>
            Xem checklist bàn giao chi tiết
          </Link>
        </div>
      </ContentSection>

      <ContentCta
        title="Kiện hàng đã sẵn sàng?"
        description="Khai báo đúng số kiện, trọng lượng và kích thước để nhận báo giá sát với dữ liệu bạn sẽ bàn giao."
        href="/shipments/new"
        label="Tạo vận đơn"
      />
    </>
  );
}

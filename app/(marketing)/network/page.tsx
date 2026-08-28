import {
  Building2Icon,
  CircleHelpIcon,
  GitMergeIcon,
  MapPinIcon,
  RouteIcon,
  ScanLineIcon,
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
import { HubDirectory } from "@/features/network/components/hub-directory";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Mạng lưới trung tâm khai thác",
  description:
    "Tra cứu hub Pavex và tìm hiểu vai trò của hub gửi, hub nhận, điểm trung chuyển cùng cách một tuyến giao vận được hình thành.",
  path: "/network",
  keywords: [
    "hub giao hàng",
    "mạng lưới logistics",
    "trung tâm khai thác",
    "hub Pavex",
  ],
});

const flow = [
  {
    title: "Hub gửi",
    description:
      "Được xác định từ khu vực người gửi và vùng phục vụ; đây là điểm bắt đầu luồng khai thác sau khi kiện được tiếp nhận.",
  },
  {
    title: "Hub trung chuyển",
    description:
      "Được bổ sung khi tuyến cần gom hàng hoặc kết nối giữa các vùng; không phải vận đơn nào cũng đi qua cùng số chặng.",
  },
  {
    title: "Hub nhận",
    description:
      "Phục vụ khu vực người nhận để tổ chức chặng phân phối cuối và cập nhật kết quả giao nhận.",
  },
] as const;

const routeFactors = [
  ["Địa chỉ gửi và nhận", "Hai đầu địa chỉ xác định vùng cần kết nối và là dữ liệu nền để lựa chọn điểm khai thác phù hợp."],
  ["Loại dịch vụ", "Mức ưu tiên thời gian và điều kiện dịch vụ có thể ảnh hưởng cách hệ thống tổ chức hành trình."],
  ["Đặc tính kiện hàng", "Số kiện, cân đo và điều kiện xử lý có thể làm một tuyến phù hợp hơn tuyến khác."],
  ["Năng lực mạng lưới", "Lịch khai thác và khả năng kết nối giữa các hub tại thời điểm xử lý cũng là một phần của quyết định tuyến."],
] as const;

export default function NetworkPage() {
  return (
    <>
      <PageHero
        eyebrow="Mạng lưới Pavex"
        title="Trung tâm khai thác được tổ chức theo địa chỉ, vai trò và tuyến"
        description="Danh bạ giúp bạn hiểu các điểm trong mạng lưới. Tuyến thực tế của một vận đơn chỉ có ý nghĩa khi đặt cùng địa chỉ gửi, địa chỉ nhận, dịch vụ và dữ liệu kiện hàng."
      />
      <MarketingPageCarousel page="network" />

      <ContentSection
        title="Tìm hub Pavex"
        description="Tìm theo tên, mã hub, địa chỉ hoặc lọc theo tỉnh/thành và cấp hub. Danh bạ phục vụ tra cứu mạng lưới, không mặc định mọi hub đều là điểm giao dịch trực tiếp."
      >
        <HubDirectory />
      </ContentSection>

      <ContentSection
        muted
        eyebrow="Hiểu vai trò từng điểm"
        title="Ba cấp độ vận hành trong mạng lưới"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={MapPinIcon}
            title="Hub địa phương"
            description="Phục vụ khu vực hẹp tại nơi có nhu cầu khai thác phù hợp và kết nối lên điểm cấp cao hơn trong mạng lưới."
          />
          <InfoCard
            icon={Building2Icon}
            title="Hub tỉnh/thành"
            description="Tiếp nhận, phân loại và điều phối kiện hàng trong phạm vi tỉnh hoặc thành phố trước khi kết nối các chặng khác."
          />
          <InfoCard
            icon={GitMergeIcon}
            title="Hub tổng vùng"
            description="Hỗ trợ gom tuyến đường dài, kết nối liên vùng và phân bổ kiện về khu vực đích khi hành trình cần trung chuyển."
            tone="accent"
          />
        </div>
      </ContentSection>

      <ContentSection title="Cách một tuyến được hình thành">
        <StepList steps={flow} />
        <p className="mt-6 flex items-start gap-3 rounded-2xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
          <RouteIcon className="mt-1 size-5 shrink-0 text-primary" />
          Danh bạ hub phản ánh các điểm khai thác đang có trong dữ liệu. Tuyến đi cụ thể của từng vận đơn vẫn được xác định riêng theo dữ liệu gửi, nhận và điều kiện mạng lưới.
        </p>
      </ContentSection>

      <ContentSection
        muted
        title="Vì sao hub gần nhất trên bản đồ chưa chắc là hub của vận đơn?"
        description="Khoảng cách địa lý chỉ là một phần. Một điểm có thể gần nhưng không phục vụ đúng luồng, không nằm trên tuyến kết nối phù hợp hoặc không có chức năng giao dịch trực tiếp."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {routeFactors.map(([title, description], index) => (
            <div key={title} className="rounded-2xl border bg-card p-6">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-black text-primary">
                {index + 1}
              </span>
              <h2 className="mt-4 font-heading text-lg font-black">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Dùng thông tin hub để đọc hành trình tốt hơn"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={ScanLineIcon}
            title="Đối chiếu mốc quét"
            description="Khi lịch sử có tên hub, bạn có thêm ngữ cảnh để biết kiện vừa được ghi nhận ở điểm nào trong hành trình."
          />
          <InfoCard
            icon={RouteIcon}
            title="Hiểu chặng trung chuyển"
            description="Việc xuất hiện nhiều hub không tự động có nghĩa là đi sai tuyến; một hành trình liên vùng có thể cần nhiều điểm kết nối."
          />
          <InfoCard
            icon={CircleHelpIcon}
            title="Không tự suy ra thời gian giao"
            description="Tên hub cho biết vị trí trong mạng lưới nhưng không đủ để kết luận chính xác thời điểm giao cuối nếu chưa xem thời gian dự kiến."
          />
        </div>
        <div className="mt-7">
          <Link href="/blog/hub-trong-hanh-trinh-giao-van" className={buttonVariants({ variant: "outline" })}>
            Đọc sâu về vai trò của hub
          </Link>
        </div>
      </ContentSection>

      <ContentCta
        title="Muốn biết tuyến dự kiến cho kiện của bạn?"
        description="Nhập địa chỉ và thông tin từng kiện; hệ thống sẽ tính báo giá dựa trên dữ liệu của yêu cầu trước khi bạn xác nhận tạo vận đơn."
        href="/shipments/new"
        label="Tạo vận đơn"
      />
    </>
  );
}

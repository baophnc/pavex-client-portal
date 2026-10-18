import type { Metadata } from "next";
import {
  BookOpenCheckIcon,
  CircleHelpIcon,
  Clock3Icon,
  FileCheckIcon,
  PackageSearchIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { BasicRequestForm } from "@/features/content/components/basic-request-form";
import {
  ContentSection,
  InfoCard,
  PageHero,
} from "@/features/content/components/content-layout";
import { MarketingPageCarousel } from "@/features/content/components/marketing-page-carousel";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Trung tâm hỗ trợ",
  description:
    "Tìm hướng dẫn về báo giá, tạo vận đơn, đóng gói, theo dõi, giao nhận, tài khoản và khiếu nại Pavex trước khi gửi yêu cầu hỗ trợ.",
  path: "/support",
  keywords: [
    "hỗ trợ Pavex",
    "hướng dẫn giao hàng",
    "câu hỏi thường gặp",
    "hỗ trợ vận đơn",
  ],
});

const faqs = [
  [
    "Làm sao theo dõi vận đơn?",
    "Nhập mã bắt đầu bằng PAVEX tại trang Tra cứu vận đơn. Lịch sử chỉ hiển thị các mốc đã được hệ thống ghi nhận, vì vậy khoảng thời gian chưa có mốc mới không tự động đồng nghĩa với thất lạc.",
  ],
  [
    "Vì sao cước thực tế có thể khác báo giá?",
    "Báo giá dựa trên dữ liệu bạn khai báo. Cước có thể thay đổi nếu cân nặng, kích thước, địa chỉ, dịch vụ, COD hoặc điều kiện liên quan khác dữ liệu ban đầu.",
  ],
  [
    "Có thể hủy vận đơn không?",
    "Khả năng hủy phụ thuộc trạng thái hiện tại. Nếu kiện đã được tiếp nhận, hướng xử lý có thể chuyển sang quy trình điều phối hoặc hoàn thay vì hủy đơn giản như trước khi bàn giao.",
  ],
  [
    "Một vận đơn có thể có nhiều kiện không?",
    "Có. Mỗi kiện nên được khai báo riêng trọng lượng, kích thước và nội dung cần thiết để báo giá và đối chiếu hành trình rõ ràng hơn.",
  ],
  [
    "Mã vận đơn chưa cập nhật thì nên làm gì?",
    "Kiểm tra đúng mã, thời điểm bàn giao và mốc gần nhất. Nếu hành trình vượt đáng kể thời gian dự kiến hoặc dữ liệu không khớp thực tế, hãy gửi yêu cầu kèm mã PAVEX.",
  ],
  [
    "Tôi quên mật khẩu thì xử lý thế nào?",
    "Dùng chức năng Quên mật khẩu trên trang đăng nhập. Không chia sẻ mật khẩu, mã xác thực hoặc liên kết đặt lại mật khẩu cho người khác.",
  ],
  [
    "Khi nào nên gửi khiếu nại?",
    "Hãy dùng quy trình khiếu nại khi cần đối soát tình trạng hàng hóa, mất mát, giao nhận hoặc cước phí. Chuẩn bị mã vận đơn và bằng chứng liên quan trước khi gửi.",
  ],
  [
    "Có nên gửi nhiều yêu cầu cho cùng một vấn đề không?",
    "Không nên nếu nội dung giống nhau. Một yêu cầu có đủ mã vận đơn, mốc thời gian và bằng chứng thường dễ theo dõi hơn nhiều yêu cầu thiếu dữ liệu.",
  ],
  [
    "Tôi có thể gửi mật khẩu hoặc mã xác thực cho hỗ trợ không?",
    "Không. Yêu cầu hỗ trợ không cần mật khẩu, mã OTP hoặc mã xác thực bí mật. Chỉ cung cấp dữ liệu cần thiết để nhận diện tài khoản hoặc vận đơn theo biểu mẫu.",
  ],
] as const;

export default function SupportPage() {
  return (
    <>
      <PageHero
        eyebrow="Tự phục vụ"
        title="Tìm câu trả lời theo đúng hành trình"
        description="Bắt đầu từ việc bạn đang làm: báo giá, tạo vận đơn, theo dõi hay đối soát. Nếu vẫn cần hỗ trợ, hãy gửi một yêu cầu có đủ mã vận đơn và bối cảnh để giảm vòng hỏi lại thông tin."
      />
      <MarketingPageCarousel page="support" />

      <ContentSection
        title="Lối tắt hỗ trợ"
        description="Các công cụ tự phục vụ thường giải quyết nhanh nhất những câu hỏi có dữ liệu rõ ràng."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={PackageSearchIcon}
            title="Tra cứu vận đơn"
            description="Xem trạng thái, mốc hành trình và ngữ cảnh hiện tại trước khi hỏi về vị trí hoặc thời gian của kiện."
          />
          <InfoCard
            icon={BookOpenCheckIcon}
            title="Đóng gói an toàn"
            description="Kiểm tra bao bì, cân đo, cách chèn lót và nhãn trước khi bàn giao để tránh lỗi khó sửa sau đó."
          />
          <InfoCard
            icon={CircleHelpIcon}
            title="Khiếu nại và đối soát"
            description="Xem bằng chứng nên giữ, phạm vi hồ sơ và cách mô tả sự việc trước khi gửi yêu cầu chính thức."
          />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/tracking" className={buttonVariants({ variant: "outline" })}>
            Tra cứu vận đơn
          </Link>
          <Link href="/guide/packing" className={buttonVariants({ variant: "outline" })}>
            Hướng dẫn đóng gói
          </Link>
          <Link href="/claims" className={buttonVariants({ variant: "outline" })}>
            Quy trình khiếu nại
          </Link>
        </div>
      </ContentSection>

      <ContentSection
        muted
        title="Trước khi liên hệ, chuẩn bị bốn nhóm thông tin"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <InfoCard
            icon={PackageSearchIcon}
            title="Mã tham chiếu"
            description="Mã PAVEX hoặc thông tin tài khoản cần thiết giúp xác định đúng dữ liệu cần kiểm tra."
          />
          <InfoCard
            icon={Clock3Icon}
            title="Mốc thời gian"
            description="Nêu thời điểm phát hiện vấn đề và mốc hành trình gần nhất thay vì chỉ ghi “đơn bị chậm”."
          />
          <InfoCard
            icon={FileCheckIcon}
            title="Bằng chứng liên quan"
            description="Ảnh, chứng từ hoặc thông tin bàn giao nên được chuẩn bị nếu nội dung cần đối soát tình trạng hoặc giá trị."
          />
          <InfoCard
            icon={ShieldCheckIcon}
            title="Không gửi bí mật đăng nhập"
            description="Không cung cấp password, OTP, mã xác thực hoặc liên kết đặt lại mật khẩu trong nội dung hỗ trợ."
          />
        </div>
      </ContentSection>

      <ContentSection title="Câu hỏi thường gặp">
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
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Chưa tìm thấy câu trả lời?{" "}
          <Link href="/contact" className="font-bold text-primary hover:underline">
            Gửi yêu cầu hỗ trợ
          </Link>
          .
        </p>
      </ContentSection>

      <ContentSection
        id="gui-yeu-cau"
        muted
        eyebrow="Cần thêm trợ giúp"
        title="Mô tả vấn đề bạn đang gặp"
        description="Một yêu cầu rõ ràng nên có mã liên quan, trạng thái hiện tại, điều bạn mong đợi và dữ liệu có thể kiểm tra."
      >
        <BasicRequestForm kind="support" />
      </ContentSection>
    </>
  );
}

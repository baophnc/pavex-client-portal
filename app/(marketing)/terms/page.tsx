import { LegalDocument } from "@/features/content/components/content-layout";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Điều khoản sử dụng",
  description:
    "Các nguyên tắc về tài khoản, khai báo vận đơn, cước phí, giao nhận và trách nhiệm khi sử dụng Pavex.",
  path: "/terms",
  keywords: ["điều khoản Pavex", "điều khoản giao hàng"],
});

export default function TermsPage() {
  return (
    <LegalDocument title="Điều khoản sử dụng" updatedAt="21/08/2026">
      <p className="rounded-2xl border border-brand-accent/30 bg-brand-accent/10 p-4 text-foreground"><strong>Bản dự thảo:</strong> nội dung cần được bộ phận pháp lý rà soát trước khi áp dụng chính thức.</p>
      <section><h2>1. Phạm vi áp dụng</h2><p>Điều khoản này điều chỉnh việc tạo tài khoản, sử dụng nền tảng và yêu cầu cung cấp dịch vụ giao vận Pavex. Chính sách riêng hoặc thỏa thuận thương mại có thể bổ sung điều kiện cho merchant và dịch vụ chuyên biệt.</p></section>
      <section><h2>2. Tài khoản người dùng</h2><ul><li>Cung cấp thông tin chính xác, xác thực email và bảo vệ thông tin đăng nhập.</li><li>Thông báo khi phát hiện truy cập trái phép hoặc dữ liệu tài khoản không chính xác.</li><li>Không dùng tài khoản để giả mạo, gây gián đoạn hệ thống hoặc thực hiện hành vi trái pháp luật.</li></ul></section>
      <section><h2>3. Khai báo vận đơn và kiện hàng</h2><p>Người gửi phải khai báo đúng địa chỉ, nội dung, số kiện, trọng lượng, kích thước, giá trị và yêu cầu đặc biệt. Pavex có quyền cân đo, kiểm tra điều kiện đóng gói và điều chỉnh cước hoặc từ chối hàng không phù hợp.</p></section>
      <section><h2>4. Cước phí và thu hộ</h2><p>Báo giá được tính từ dữ liệu tại thời điểm yêu cầu. Cước cuối cùng có thể thay đổi theo cân đo thực tế, vùng phục vụ, dịch vụ, phụ phí và tình trạng vận hành. Khoản thu hộ không phải là giá trị bảo hiểm.</p></section>
      <section><h2>5. Giao nhận và trạng thái</h2><p>Thời gian dự kiến không phải cam kết tuyệt đối. Người dùng cần theo dõi trạng thái vận đơn và phối hợp cung cấp thông tin khi phát sinh vấn đề địa chỉ, người nhận hoặc hàng hóa.</p></section>
      <section><h2>6. Khiếu nại và giới hạn trách nhiệm</h2><p>Khiếu nại cần gửi trong thời hạn áp dụng cùng bằng chứng hợp lệ. Căn cứ và giới hạn bồi thường phải được xác định bởi điều khoản dịch vụ chính thức, giá trị chứng minh được và trách nhiệm thực tế của các bên.</p></section>
      <section><h2>7. Thay đổi và chấm dứt</h2><p>Pavex có thể cập nhật tính năng hoặc điều khoản và sẽ công bố ngày hiệu lực phù hợp. Tài khoản có thể bị hạn chế khi có dấu hiệu vi phạm, rủi ro an toàn hoặc yêu cầu từ cơ quan có thẩm quyền.</p></section>
    </LegalDocument>
  );
}

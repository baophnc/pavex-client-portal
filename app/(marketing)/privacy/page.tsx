import { LegalDocument } from "@/features/content/components/content-layout";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Chính sách quyền riêng tư",
  description:
    "Tìm hiểu cách Pavex thu thập, sử dụng, bảo vệ và quản lý dữ liệu cá nhân trên nền tảng giao vận.",
  path: "/privacy",
  keywords: ["quyền riêng tư Pavex", "bảo vệ dữ liệu cá nhân"],
});

export default function PrivacyPage() {
  return (
    <LegalDocument title="Chính sách quyền riêng tư" updatedAt="21/08/2026">
      <p className="rounded-2xl border border-brand-accent/30 bg-brand-accent/10 p-4 text-foreground"><strong>Bản dự thảo:</strong> cần hoàn thiện căn cứ pháp lý, thời hạn lưu trữ và đầu mối tiếp nhận trước khi phát hành chính thức.</p>
      <section><h2>1. Dữ liệu được xử lý</h2><ul><li>Thông tin tài khoản như email, họ tên, số điện thoại và trạng thái xác thực.</li><li>Địa chỉ, thông tin người gửi, người nhận và dữ liệu cần thiết để thực hiện vận chuyển.</li><li>Dữ liệu vận đơn, kiện hàng, báo giá, trạng thái, thu hộ và lịch sử hỗ trợ.</li><li>Dữ liệu kỹ thuật cần cho bảo mật, phòng chống gian lận và vận hành hệ thống.</li></ul></section>
      <section><h2>2. Mục đích sử dụng</h2><p>Dữ liệu được dùng để xác thực người dùng, cung cấp báo giá, tạo và khai thác vận đơn, hỗ trợ khách hàng, đối soát, bảo vệ hệ thống và tuân thủ nghĩa vụ pháp luật.</p></section>
      <section><h2>3. Chia sẻ dữ liệu</h2><p>Thông tin chỉ nên được chia sẻ trong phạm vi cần thiết với người gửi, người nhận, merchant, đội ngũ khai thác, nhà cung cấp hạ tầng hoặc cơ quan có thẩm quyền. Mỗi bên chỉ được truy cập dữ liệu phù hợp với vai trò.</p></section>
      <section><h2>4. Lưu trữ và bảo mật</h2><p>Pavex áp dụng kiểm soát truy cập, ghi nhận hoạt động và biện pháp kỹ thuật phù hợp với rủi ro. Thời hạn lưu trữ cần dựa trên mục đích xử lý, yêu cầu đối soát và nghĩa vụ pháp luật.</p></section>
      <section><h2>5. Quyền của người dùng</h2><p>Tùy quy định áp dụng, người dùng có thể yêu cầu xem, chỉnh sửa, hạn chế xử lý hoặc xóa dữ liệu. Một số dữ liệu vẫn cần được lưu để hoàn tất vận đơn, giải quyết tranh chấp hoặc đáp ứng nghĩa vụ pháp lý.</p></section>
      <section><h2>6. Cookie và phiên đăng nhập</h2><p>Nền tảng có thể dùng cookie cần thiết để duy trì phiên, bảo mật và ghi nhớ lựa chọn. Công cụ phân tích hoặc quảng cáo không nên được kích hoạt trước khi có thông báo và cơ chế đồng ý phù hợp.</p></section>
      <section><h2>7. Cập nhật chính sách</h2><p>Mọi phiên bản chính thức cần nêu ngày hiệu lực và cách thông báo khi có thay đổi quan trọng đối với mục đích hoặc phạm vi xử lý dữ liệu.</p></section>
    </LegalDocument>
  );
}

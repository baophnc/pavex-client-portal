export type MarketingPageKey =
  | "home"
  | "pricing"
  | "tracking"
  | "packing"
  | "prohibited"
  | "support"
  | "contact"
  | "claims"
  | "about"
  | "blog"
  | "careers"
  | "network";

export type PageCarouselSlide = {
  eyebrow: string;
  title: string;
  description: string;
  highlights: readonly string[];
  href?: string;
  actionLabel?: string;
};

export type PageCarouselContent = {
  label: string;
  slides: readonly PageCarouselSlide[];
};

export const pageCarouselContent: Record<MarketingPageKey, PageCarouselContent> = {
  home: {
    label: "Khám phá Pavex",
    slides: [
      {
        eyebrow: "Báo giá trước",
        title: "Biết chi phí dự kiến trước khi tạo vận đơn",
        description:
          "Khai báo nơi gửi, nơi nhận và từng kiện hàng để so sánh dịch vụ phù hợp với nhu cầu.",
        highlights: ["Standard và Express", "Trọng lượng tính cước", "Phí COD và phụ phí"],
        href: "/pricing",
        actionLabel: "Ước tính cước",
      },
      {
        eyebrow: "Một hành trình",
        title: "Theo dõi vận đơn bằng mã PAVEX",
        description:
          "Tra cứu các mốc đã được ghi nhận từ lúc tiếp nhận, trung chuyển đến khi hoàn tất giao nhận.",
        highlights: ["Trạng thái hiện tại", "Dòng thời gian khai thác", "Thông tin từng kiện"],
        href: "/tracking",
        actionLabel: "Tra cứu vận đơn",
      },
      {
        eyebrow: "Chuẩn bị đúng",
        title: "Đóng gói và khai báo chính xác ngay từ đầu",
        description:
          "Bao bì phù hợp và số liệu cân đo đúng giúp báo giá sát hơn, đồng thời giảm gián đoạn khai thác.",
        highlights: ["Chọn bao bì", "Cố định hàng hóa", "Niêm phong và ghi nhãn"],
        href: "/guide/packing",
        actionLabel: "Xem hướng dẫn",
      },
    ],
  },
  pricing: {
    label: "Hiểu báo giá",
    slides: [
      {
        eyebrow: "Dữ liệu đầu vào",
        title: "Cân đo từng kiện, không ước lượng cả vận đơn",
        description:
          "Mỗi kiện cần trọng lượng và ba chiều riêng để hệ thống xác định trọng lượng tính cước.",
        highlights: ["Trọng lượng thực", "Trọng lượng quy đổi", "Lấy giá trị lớn hơn"],
      },
      {
        eyebrow: "Cấu phần cước",
        title: "Tách rõ cước cơ bản và khoản cộng thêm",
        description:
          "Báo giá dự kiến cần thể hiện dịch vụ, vùng phục vụ, COD, giá trị hàng và phụ phí có liên quan.",
        highlights: ["Cước vận chuyển", "Phí thu hộ COD", "Phụ phí theo điều kiện"],
      },
      {
        eyebrow: "Trước khi xác nhận",
        title: "Kiểm tra địa chỉ và người trả phí",
        description:
          "Một thay đổi nhỏ ở địa chỉ, dịch vụ hoặc thông tin kiện đều có thể làm thay đổi báo giá.",
        highlights: ["Địa chỉ gửi và nhận", "Dịch vụ đã chọn", "Thông tin người thanh toán"],
        href: "/shipments/new",
        actionLabel: "Tạo vận đơn",
      },
    ],
  },
  tracking: {
    label: "Đọc hành trình",
    slides: [
      {
        eyebrow: "Mã tra cứu",
        title: "Sử dụng đúng mã vận đơn bắt đầu bằng PAVEX",
        description:
          "Mã vận đơn là định danh chính để tìm hành trình; mã kiện chỉ dùng khi cần xem chi tiết một kiện cụ thể.",
        highlights: ["Không thêm khoảng trắng", "Kiểm tra đủ ký tự", "Giữ mã để đối soát"],
      },
      {
        eyebrow: "Trạng thái",
        title: "Mỗi mốc phản ánh một hoạt động đã ghi nhận",
        description:
          "Dòng thời gian giúp phân biệt chờ lấy hàng, đã tiếp nhận, đang trung chuyển và đang giao.",
        highlights: ["Thời điểm cập nhật", "Hub liên quan", "Ghi chú giao nhận"],
      },
      {
        eyebrow: "Cần hỗ trợ",
        title: "Chuẩn bị mã vận đơn trước khi liên hệ",
        description:
          "Nếu trạng thái không thay đổi như dự kiến, mã PAVEX và mốc gần nhất giúp quá trình kiểm tra nhanh hơn.",
        highlights: ["Mã PAVEX", "Mốc cập nhật cuối", "Nội dung cần kiểm tra"],
        href: "/support",
        actionLabel: "Đến trung tâm hỗ trợ",
      },
    ],
  },
  packing: {
    label: "Đóng gói theo lớp",
    slides: [
      {
        eyebrow: "Lớp ngoài",
        title: "Chọn bao bì chịu được trọng lượng thực tế",
        description:
          "Thùng cần còn nguyên vẹn, vừa với hàng và không mang nhãn cũ có thể gây nhầm lẫn khi quét.",
        highlights: ["Thùng đúng kích thước", "Đáy được gia cố", "Gỡ toàn bộ nhãn cũ"],
      },
      {
        eyebrow: "Lớp bảo vệ",
        title: "Không để hàng dịch chuyển trong kiện",
        description:
          "Bọc riêng từng món, ngăn các bề mặt chạm nhau và lấp đầy khoảng trống bằng vật liệu phù hợp.",
        highlights: ["Bọc từng sản phẩm", "Chèn kín khoảng trống", "Tách hàng dễ vỡ"],
      },
      {
        eyebrow: "Lớp hoàn thiện",
        title: "Niêm phong để nhãn vận đơn luôn dễ quét",
        description:
          "Dán kín các mép thùng và đặt nhãn trên bề mặt phẳng, không gấp qua cạnh hoặc phủ băng dính lên mã.",
        highlights: ["Dán theo hình chữ H", "Nhãn trên mặt phẳng", "Chụp lại trước bàn giao"],
        href: "/shipments/new",
        actionLabel: "Khai báo kiện hàng",
      },
    ],
  },
  prohibited: {
    label: "Kiểm tra trước khi gửi",
    slides: [
      {
        eyebrow: "Không chấp nhận",
        title: "Loại trừ hàng hóa trái pháp luật và nguy hiểm",
        description:
          "Người gửi chịu trách nhiệm về nội dung kiện; hàng cấm có thể bị từ chối hoặc chuyển xử lý theo quy định.",
        highlights: ["Vũ khí và chất cấm", "Chất cháy nổ", "Vật liệu sinh học nguy hiểm"],
      },
      {
        eyebrow: "Cần xác nhận",
        title: "Một số nhóm hàng cần điều kiện khai thác riêng",
        description:
          "Pin, chất lỏng, dược phẩm hoặc hàng giá trị cao có thể cần chứng từ, bao bì và giới hạn tuyến.",
        highlights: ["Khai báo thành phần", "Chuẩn bị chứng từ", "Xác nhận tuyến phục vụ"],
      },
      {
        eyebrow: "Khi chưa chắc",
        title: "Mô tả đầy đủ trước khi tạo vận đơn",
        description:
          "Tên hàng chung chung không đủ để đánh giá; hãy cung cấp thành phần, tình trạng pin, chất lỏng và cách đóng gói.",
        highlights: ["Tên hàng cụ thể", "Đặc tính an toàn", "Bao bì dự kiến"],
        href: "/contact",
        actionLabel: "Chuẩn bị yêu cầu hỗ trợ",
      },
    ],
  },
  support: {
    label: "Chọn đúng hướng hỗ trợ",
    slides: [
      {
        eyebrow: "Tự tra cứu",
        title: "Bắt đầu từ trạng thái vận đơn hiện tại",
        description:
          "Phần lớn câu hỏi giao nhận cần mã PAVEX và mốc cập nhật cuối trước khi có thể kiểm tra sâu hơn.",
        highlights: ["Tra cứu mã vận đơn", "Đọc dòng thời gian", "Xác định mốc bất thường"],
        href: "/tracking",
        actionLabel: "Tra cứu ngay",
      },
      {
        eyebrow: "Tự chuẩn bị",
        title: "Kiểm tra đóng gói và quy định hàng hóa",
        description:
          "Xem hướng dẫn trước khi gửi giúp hạn chế từ chối tiếp nhận hoặc điều chỉnh thông tin kiện.",
        highlights: ["Quy cách bao bì", "Danh mục hạn chế", "Số liệu cân đo"],
        href: "/guide/packing",
        actionLabel: "Xem hướng dẫn",
      },
      {
        eyebrow: "Đối soát",
        title: "Giữ bằng chứng khi phát sinh mất mát hoặc hư hỏng",
        description:
          "Ảnh bao bì, nhãn, hàng hóa và chứng từ giá trị là cơ sở quan trọng để xử lý yêu cầu.",
        highlights: ["Không bỏ bao bì", "Chụp nhiều góc", "Giữ chứng từ giá trị"],
        href: "/claims",
        actionLabel: "Xem quy trình khiếu nại",
      },
    ],
  },
  contact: {
    label: "Chuẩn bị yêu cầu",
    slides: [
      {
        eyebrow: "Xác định vấn đề",
        title: "Nêu rõ điều đã xảy ra và điều bạn mong đợi",
        description:
          "Một yêu cầu cụ thể giúp phân loại đúng cho tài khoản, cước phí, giao nhận hay khiếu nại.",
        highlights: ["Loại vấn đề", "Thời điểm phát hiện", "Kết quả mong đợi"],
      },
      {
        eyebrow: "Dữ liệu đối chiếu",
        title: "Luôn kèm mã PAVEX nếu liên quan vận đơn",
        description:
          "Mã vận đơn, trạng thái gần nhất và thông tin người gửi giúp xác định đúng hồ sơ cần kiểm tra.",
        highlights: ["Mã vận đơn", "Mốc trạng thái", "Tài khoản liên quan"],
        href: "/tracking",
        actionLabel: "Kiểm tra trạng thái",
      },
      {
        eyebrow: "Bằng chứng",
        title: "Giữ tài liệu gốc cho đến khi hoàn tất đối soát",
        description:
          "Không chỉnh sửa nhãn hoặc bỏ bao bì nếu yêu cầu liên quan tình trạng hàng hóa khi giao nhận.",
        highlights: ["Ảnh nguyên bản", "Bao bì và nhãn", "Hóa đơn hoặc chứng từ"],
        href: "/claims",
        actionLabel: "Xem hồ sơ cần có",
      },
    ],
  },
  claims: {
    label: "Hồ sơ khiếu nại",
    slides: [
      {
        eyebrow: "Ghi nhận ban đầu",
        title: "Chụp hiện trạng trước khi thay đổi bao bì",
        description:
          "Ảnh tổng thể và cận cảnh ở nhiều góc giúp đối chiếu nhãn, vết hư hỏng và lớp bảo vệ bên trong.",
        highlights: ["Toàn bộ các mặt kiện", "Nhãn vận đơn", "Vị trí hư hỏng"],
      },
      {
        eyebrow: "Chứng minh giá trị",
        title: "Chuẩn bị chứng từ phù hợp với hàng hóa",
        description:
          "Giá trị khai báo là dữ liệu tham chiếu; kết quả còn phụ thuộc chứng từ, điều khoản và hồ sơ thực tế.",
        highlights: ["Hóa đơn mua hàng", "Đặc điểm sản phẩm", "Giá trị có căn cứ"],
      },
      {
        eyebrow: "Theo dõi xử lý",
        title: "Đối chiếu bằng cùng một mã vận đơn",
        description:
          "Giữ mã PAVEX và nội dung yêu cầu thống nhất để hạn chế tách thông tin thành nhiều hồ sơ khác nhau.",
        highlights: ["Một mã tham chiếu", "Mốc trao đổi", "Kết quả và căn cứ"],
        href: "/tracking",
        actionLabel: "Xem hành trình vận đơn",
      },
    ],
  },
  about: {
    label: "Pavex được xây như thế nào",
    slides: [
      {
        eyebrow: "Dữ liệu cốt lõi",
        title: "Vận đơn kết nối toàn bộ hành trình",
        description:
          "Người gửi, người nhận, kiện hàng, báo giá và trạng thái khai thác cùng tham chiếu một vận đơn nhất quán.",
        highlights: ["Mã PAVEX duy nhất", "Nhiều kiện hàng", "Dòng thời gian trạng thái"],
      },
      {
        eyebrow: "Mạng lưới",
        title: "Hub được chọn theo địa chỉ và vùng phục vụ",
        description:
          "Tuyến không được gắn cứng trên giao diện mà hình thành từ dữ liệu gửi, nhận và điều kiện vận hành.",
        highlights: ["Hub gửi", "Hub trung chuyển", "Hub nhận"],
        href: "/network",
        actionLabel: "Tìm hiểu mạng lưới",
      },
      {
        eyebrow: "Trải nghiệm",
        title: "Mỗi vai trò nhìn thấy đúng phần việc của mình",
        description:
          "Khách hàng và merchant dùng chung ngôn ngữ vận hành nhưng có luồng nghiệp vụ và quyền truy cập phù hợp.",
        highlights: ["Khách hàng", "Merchant", "Đội ngũ vận hành"],
        href: "/merchant/onboarding",
        actionLabel: "Tìm hiểu Merchant",
      },
    ],
  },
  blog: {
    label: "Chủ đề nên đọc",
    slides: [
      {
        eyebrow: "Đóng gói",
        title: "Ba lớp bảo vệ cho một kiện hàng",
        description:
          "Bao bì ngoài, vật liệu cố định và lớp niêm phong cần phối hợp để bảo vệ hàng trong quá trình khai thác.",
        highlights: ["Chọn thùng", "Chèn lót", "Niêm phong"],
        href: "/guide/packing",
        actionLabel: "Đọc hướng dẫn",
      },
      {
        eyebrow: "Cước phí",
        title: "Trọng lượng quy đổi ảnh hưởng báo giá",
        description:
          "Kiện nhẹ nhưng chiếm nhiều thể tích vẫn cần không gian vận chuyển, vì vậy kích thước phải được khai báo đúng.",
        highlights: ["Cân nặng thực", "Ba chiều kiện", "Trọng lượng tính cước"],
        href: "/pricing",
        actionLabel: "Thử công cụ báo giá",
      },
      {
        eyebrow: "An toàn",
        title: "Kiểm tra hàng hóa trước khi bàn giao",
        description:
          "Phân biệt hàng không được chấp nhận và hàng cần xác nhận điều kiện riêng trước khi tạo vận đơn.",
        highlights: ["Hàng cấm", "Hàng hạn chế", "Chứng từ cần thiết"],
        href: "/prohibited",
        actionLabel: "Xem danh mục",
      },
    ],
  },
  careers: {
    label: "Làm việc tại Pavex",
    slides: [
      {
        eyebrow: "Sản phẩm",
        title: "Biến nghiệp vụ phức tạp thành luồng rõ ràng",
        description:
          "Đội ngũ sản phẩm bắt đầu từ hành trình thực tế thay vì chỉ sao chép giao diện của hệ thống cũ.",
        highlights: ["Hiểu nghiệp vụ", "Thiết kế theo vai trò", "Đo lường kết quả"],
      },
      {
        eyebrow: "Kỹ thuật",
        title: "Xây mô-đun có ranh giới và dữ liệu nhất quán",
        description:
          "Vận đơn, kiện hàng, mạng lưới, cước phí và thông báo cần phối hợp mà không phụ thuộc chặt lẫn nhau.",
        highlights: ["Ranh giới mô-đun", "Hợp đồng API", "Khả năng quan sát"],
      },
      {
        eyebrow: "Vận hành",
        title: "Đưa phản hồi tuyến đầu trở lại sản phẩm",
        description:
          "Dữ liệu từ lấy hàng, hub và giao nhận giúp đội ngũ phát hiện điểm nghẽn và ưu tiên cải tiến đúng chỗ.",
        highlights: ["Quy trình thực tế", "Dữ liệu có căn cứ", "Cải tiến liên tục"],
      },
    ],
  },
  network: {
    label: "Hành trình qua mạng lưới",
    slides: [
      {
        eyebrow: "Chặng đầu",
        title: "Hub gửi được chọn theo địa chỉ người gửi",
        description:
          "Hệ thống đối chiếu đơn vị hành chính, vùng phục vụ và khả năng khai thác để chọn điểm bắt đầu phù hợp.",
        highlights: ["Địa chỉ gửi", "Vùng phục vụ", "Khả năng tiếp nhận"],
      },
      {
        eyebrow: "Trung chuyển",
        title: "Hub tổng kết nối các tuyến liên vùng",
        description:
          "Kiện có thể được gom và phân bổ lại qua hub tổng; không phải mọi hành trình đều có cùng số điểm trung chuyển.",
        highlights: ["Gom tuyến", "Phân loại", "Chuyển vùng"],
      },
      {
        eyebrow: "Chặng cuối",
        title: "Hub nhận tổ chức phân phối đến người nhận",
        description:
          "Địa chỉ nhận và vùng phục vụ quyết định điểm phân phối cuối trước khi kiện được bàn giao.",
        highlights: ["Hub nhận", "Điều phối giao", "Kết quả giao nhận"],
        href: "/shipments/new",
        actionLabel: "Xem tuyến dự kiến",
      },
    ],
  },
};

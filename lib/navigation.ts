export type NavigationItem = {
  label: string;
  href: string;
  description?: string;
  audience?: "public" | "merchant";
  children?: readonly NavigationItem[];
};

export const primaryNavigation = [
  {
    label: "Gửi hàng",
    href: "/shipments/new",
    children: [
      {
        label: "Tổng quan shop",
        href: "/shop",
        audience: "merchant",
        description: "Đơn đang xử lý, giao thành công và tiền thu hộ của shop.",
      },
      {
        label: "Đơn hàng của shop",
        href: "/shipments",
        audience: "merchant",
        description: "Xem trạng thái, phí và hành trình các vận đơn.",
      },
      {
        label: "Tạo vận đơn",
        href: "/shipments/new",
        audience: "merchant",
        description: "Tạo yêu cầu giao hàng trong vài bước.",
      },
      {
        label: "Hướng dẫn đóng gói",
        href: "/guide/packing",
        description: "Chuẩn bị bao bì, chèn lót và niêm phong an toàn.",
      },
      {
        label: "Hàng cấm vận chuyển",
        href: "/prohibited",
        description: "Kiểm tra hàng cấm và hàng cần điều kiện riêng.",
      },
    ],
  },
  {
    label: "Tra cứu",
    href: "/tracking",
    children: [
      {
        label: "Tra cứu vận đơn",
        href: "/tracking",
        description: "Theo dõi trạng thái và các mốc hành trình.",
      },
      {
        label: "Ước tính cước",
        href: "/pricing",
        description: "Tính chi phí dự kiến từ thông tin kiện hàng.",
      },
      {
        label: "Tìm hub Pavex",
        href: "/network",
        description: "Tìm trung tâm khai thác theo từ khóa và khu vực.",
      },
    ],
  },
  {
    label: "Hỗ trợ",
    href: "/support",
    children: [
      {
        label: "Trung tâm hỗ trợ",
        href: "/support",
        description: "Câu hỏi thường gặp và hướng dẫn sử dụng.",
      },
      {
        label: "Liên hệ Pavex",
        href: "/contact",
        description: "Gửi yêu cầu để được đội ngũ hỗ trợ.",
      },
      {
        label: "Khiếu nại & bồi thường",
        href: "/claims",
        description: "Chuẩn bị hồ sơ và bằng chứng đối soát.",
      },
    ],
  },
  {
    label: "Blog",
    href: "/blog",
  },
  {
    label: "Về Pavex",
    href: "/about",
    children: [
      {
        label: "Về chúng tôi",
        href: "/about",
        description: "Câu chuyện, sứ mệnh và mạng lưới Pavex.",
      },
      {
        label: "Tuyển dụng",
        href: "/careers",
        description: "Cùng chúng tôi kết nối mọi hành trình.",
      },
    ],
  },
] as const satisfies readonly NavigationItem[];

export function getPrimaryNavigation(canManageShipments: boolean) {
  return primaryNavigation.map((item) => {
    if (!("children" in item)) {
      return item;
    }

    const children = item.children.filter(
      (child) =>
        !("audience" in child) ||
        child.audience !== "merchant" ||
        canManageShipments,
    );

    return {
      ...item,
      href: children.some((child) => child.href === item.href)
        ? item.href
        : (children[0]?.href ?? item.href),
      children,
    };
  });
}

export const footerNavigation = {
  services: [
    { label: "Tra cứu vận đơn", href: "/tracking" },
    { label: "Ước tính cước", href: "/pricing" },
    { label: "Tìm hub Pavex", href: "/network" },
    { label: "Hướng dẫn đóng gói", href: "/guide/packing" },
  ],
  resources: [
    { label: "Blog giao vận", href: "/blog" },
    { label: "Hàng cấm vận chuyển", href: "/prohibited" },
    { label: "Trung tâm hỗ trợ", href: "/support" },
    { label: "Khiếu nại & bồi thường", href: "/claims" },
  ],
  company: [
    { label: "Về Pavex", href: "/about" },
    { label: "Tuyển dụng", href: "/careers" },
    { label: "Liên hệ", href: "/contact" },
    { label: "Điều khoản sử dụng", href: "/terms" },
  ],
} as const;

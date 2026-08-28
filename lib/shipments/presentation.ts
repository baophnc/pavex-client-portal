import type {
  GoodsCategory,
  ParcelStage,
  ParcelStatus,
  ShipmentLifecycleStatus,
  ShipmentRouteLegStatus,
  ShipmentStatus,
} from "./contracts";

export const shipmentStatusLabels: Record<ShipmentStatus, string> = {
  AwaitingPickup: "Chờ lấy hàng",
  PickedUp: "Đã lấy hàng",
  AtOriginHub: "Tại hub gửi",
  InTransit: "Đang trung chuyển",
  AtDestinationHub: "Tại hub nhận",
  OutForDelivery: "Đang giao",
  DeliveryFailed: "Giao chưa thành công",
  PartiallyDelivered: "Đã giao một phần",
  Delivered: "Đã giao",
  Returning: "Đang hoàn",
  Returned: "Đã hoàn",
  Cancelled: "Đã hủy",
};

export const shipmentLifecycleStatusLabels: Record<ShipmentLifecycleStatus, string> = {
  Draft: "Nháp",
  Active: "Đang hoạt động",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};

export const parcelStatusLabels: Record<ParcelStatus, string> = {
  AwaitingPickup: "Chờ lấy hàng",
  PickedUp: "Đã lấy hàng",
  AtOriginHub: "Tại hub gửi",
  InTransit: "Đang trung chuyển",
  AtDestinationHub: "Tại hub nhận",
  OutForDelivery: "Đang giao",
  DeliveryFailed: "Giao chưa thành công",
  Delivered: "Đã giao",
  Returning: "Đang hoàn",
  Returned: "Đã hoàn",
  Cancelled: "Đã hủy",
};

export const parcelStageLabels: Record<ParcelStage, string> = {
  AwaitingPickup: "Chờ lấy hàng",
  PickedUp: "Đã lấy hàng",
  AtHub: "Tại hub",
  InTransit: "Đang trung chuyển",
  OutForDelivery: "Đang giao",
  DeliveryException: "Có ngoại lệ giao hàng",
  Delivered: "Đã giao",
  Returning: "Đang hoàn",
  Returned: "Đã hoàn",
  Cancelled: "Đã hủy",
};

export const shipmentRouteLegStatusLabels: Record<ShipmentRouteLegStatus, string> = {
  Reserved: "Đã giữ chỗ",
  Consumed: "Đã đi qua",
  Released: "Đã giải phóng",
};

export const goodsCategoryLabels: Record<GoodsCategory, string> = {
  Documents: "Tài liệu",
  Apparel: "Thời trang",
  Electronics: "Điện tử",
  DryFood: "Thực phẩm khô",
  Cosmetics: "Mỹ phẩm",
  Household: "Gia dụng",
  FragileGoods: "Hàng dễ vỡ",
  Other: "Khác",
};

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function statusLabel(value: string) {
  return shipmentStatusLabels[value as ShipmentStatus] ?? value;
}

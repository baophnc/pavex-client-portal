import type {
  GoodsCategory,
  ParcelStatus,
  ShipmentCollectionStatus,
  ShipmentLifecycleStatus,
  ShipmentRoutingStatus,
  ShipmentServiceLevel,
  ShipmentStatus,
} from "./contracts";

export const shipmentStatusLabels: Record<ShipmentStatus, string> = {
  AWAITING_PICKUP: "Chờ lấy hàng",
  PICKED_UP: "Đã lấy hàng",
  AT_ORIGIN_HUB: "Đã đến bưu cục gửi",
  IN_TRANSIT: "Đang trung chuyển",
  AT_DESTINATION_HUB: "Đã đến bưu cục phát",
  OUT_FOR_DELIVERY: "Đang giao",
  DELIVERY_FAILED: "Giao chưa thành công",
  PARTIALLY_DELIVERED: "Đã giao một phần",
  DELIVERED: "Đã giao",
  RETURNING: "Đang hoàn",
  RETURNED: "Đã hoàn",
  CANCELLED: "Đã hủy",
};

export const shipmentLifecycleStatusLabels: Record<ShipmentLifecycleStatus, string> = {
  ACTIVE: "Đang hoạt động",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
};

export const parcelStatusLabels: Record<ParcelStatus, string> = {
  AWAITING_PICKUP: "Chờ lấy hàng",
  PICKED_UP: "Đã lấy hàng",
  AT_ORIGIN_HUB: "Đã đến bưu cục gửi",
  AT_TRANSIT_HUB: "Đã đến bưu cục trung chuyển",
  IN_TRANSIT: "Đang trung chuyển",
  AT_DESTINATION_HUB: "Đã đến bưu cục phát",
  OUT_FOR_DELIVERY: "Đang giao",
  DELIVERY_FAILED: "Giao chưa thành công",
  DELIVERED: "Đã giao",
  RETURNING: "Đang hoàn",
  RETURNED: "Đã hoàn",
  CANCELLED: "Đã hủy",
};

export const shipmentRoutingStatusLabels: Record<ShipmentRoutingStatus, string> = {
  UNPLANNED: "Chưa phân tuyến",
  RESERVED: "Đã giữ tải",
  IN_TRANSIT: "Đang vận chuyển",
  CONSUMED: "Đã sử dụng",
  RELEASED: "Đã giải phóng",
};

export const shipmentCollectionStatusLabels: Record<ShipmentCollectionStatus, string> = {
  NOT_REQUIRED: "Không thu tiền",
  PENDING: "Chờ thu khi giao",
  COLLECTED: "Đã thu",
  VOIDED: "Không thu (đơn đã kết thúc)",
};

export const shipmentServiceLevelLabels: Record<ShipmentServiceLevel, string> = {
  STANDARD: "Tiêu chuẩn",
  EXPRESS: "Nhanh",
};

export const goodsCategoryLabels: Record<GoodsCategory, string> = {
  DOCUMENTS: "Tài liệu",
  APPAREL: "Thời trang",
  ELECTRONICS: "Điện tử",
  DRY_FOOD: "Thực phẩm khô",
  COSMETICS: "Mỹ phẩm",
  HOUSEHOLD: "Gia dụng",
  FRAGILE_GOODS: "Hàng dễ vỡ",
  OTHER: "Khác",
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
  return shipmentStatusLabels[value as ShipmentStatus] ?? parcelStatusLabels[value as ParcelStatus] ?? value;
}

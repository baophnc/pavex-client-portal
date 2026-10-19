/**
 * Orders created from a spreadsheet: the rows the browser sends to the BFF, a slice at a time, and what comes back.
 * Shared by the import screen, the BFF route and the Shipment API call.
 */

export const BULK_SLICE_SIZE = 10;
export const BULK_MAX_ROWS = 1000;

export type BulkOrderRow = {
  rowNumber: number;
  /** From the row's content: the same row uploaded again returns its order instead of a second one. */
  clientKey?: string;
  merchantReference?: string;
  pickupAddressId: string;
  recipient: {
    contactName: string;
    contactPhone: string;
    addressLine: string;
    provinceCode: string;
    wardCode: string;
  };
  parcel: {
    description: string;
    quantity: number;
    category: string;
    isFragile: boolean;
    weightKg: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
  };
  declaredValue: number;
  codAmount: number;
  serviceLevel: "STANDARD" | "EXPRESS";
  shippingFeePayer: "SENDER" | "RECIPIENT";
  note?: string;
};

export type BulkCreateInput = { batchId: string; rows: BulkOrderRow[] };

export type BulkRowResult = {
  rowNumber: number;
  status: "CREATED" | "FAILED";
  trackingCode?: string;
  shippingFee?: number;
  replayed?: boolean;
  code?: string;
  message?: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

const text = (value: unknown, max: number) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const optionalText = (value: unknown, max: number) => value === undefined || (typeof value === "string" && value.length <= max);
const positive = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value > 0;
const money = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;

/** The shape the BFF accepts; the import screen has already checked each value, the Shipment API checks the rules. */
export function parseBulkCreateInput(value: unknown): BulkCreateInput | null {
  const body = record(value);
  if (!body || typeof body.batchId !== "string" || !UUID.test(body.batchId)) return null;
  if (!Array.isArray(body.rows) || body.rows.length === 0 || body.rows.length > BULK_SLICE_SIZE) return null;
  for (const item of body.rows) {
    const row = record(item);
    const recipient = record(row?.recipient);
    const parcel = record(row?.parcel);
    if (!row || !recipient || !parcel) return null;
    const valid =
      Number.isSafeInteger(row.rowNumber) && (row.rowNumber as number) >= 1 &&
      (row.clientKey === undefined || (typeof row.clientKey === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(row.clientKey))) &&
      optionalText(row.merchantReference, 100) && typeof row.pickupAddressId === "string" && UUID.test(row.pickupAddressId) &&
      text(recipient.contactName, 120) && text(recipient.contactPhone, 20) && text(recipient.addressLine, 500) &&
      text(recipient.provinceCode, 20) && text(recipient.wardCode, 20) &&
      text(parcel.description, 500) && Number.isSafeInteger(parcel.quantity) && (parcel.quantity as number) >= 1 &&
      (parcel.quantity as number) <= 10000 && text(parcel.category, 40) && typeof parcel.isFragile === "boolean" &&
      positive(parcel.weightKg) && positive(parcel.lengthCm) && positive(parcel.widthCm) && positive(parcel.heightCm) &&
      money(row.declaredValue) && money(row.codAmount) &&
      (row.serviceLevel === "STANDARD" || row.serviceLevel === "EXPRESS") &&
      (row.shippingFeePayer === "SENDER" || row.shippingFeePayer === "RECIPIENT") && optionalText(row.note, 1000);
    if (!valid) return null;
  }
  return { batchId: body.batchId, rows: body.rows as BulkOrderRow[] };
}

export function parseBulkResults(value: unknown): BulkRowResult[] | null {
  const body = record(value);
  if (!body || !Array.isArray(body.results)) return null;
  const results: BulkRowResult[] = [];
  for (const item of body.results) {
    const row = record(item);
    if (!row || !Number.isSafeInteger(row.rowNumber) || (row.status !== "CREATED" && row.status !== "FAILED")) return null;
    results.push({
      rowNumber: row.rowNumber as number,
      status: row.status,
      trackingCode: typeof row.trackingCode === "string" ? row.trackingCode : undefined,
      shippingFee: typeof row.shippingFee === "number" ? row.shippingFee : undefined,
      replayed: row.replayed === true,
      code: typeof row.code === "string" ? row.code : undefined,
      message: typeof row.message === "string" ? row.message : undefined,
    });
  }
  return results;
}

/** What a shop owner reads next to a row the Shipment API refused. */
export function bulkRowErrorMessage(code: string | undefined, message?: string) {
  switch (code) {
    case "merchant_reference_duplicate": {
      const trackingCode = message?.match(/\bPAVEX[0-9A-Z]+\b/)?.[0];
      return trackingCode
        ? `Mã đơn của shop đã dùng cho vận đơn ${trackingCode}. Hãy đổi mã hoặc để trống.`
        : "Mã đơn của shop đã dùng cho một vận đơn khác đang hoạt động. Hãy đổi mã hoặc để trống.";
    }
    case "pickup_address_not_found":
      return "Điểm lấy hàng không còn tồn tại hoặc không thuộc shop của bạn.";
    case "pickup_address_invalid":
      return "Điểm lấy hàng chưa dùng được làm người gửi (số điện thoại hoặc địa chỉ không hợp lệ). Hãy cập nhật điểm lấy hàng.";
    case "invalid_address":
      return "Thông tin người nhận không hợp lệ: kiểm tra tên, số điện thoại di động và địa chỉ.";
    case "location_not_covered":
    case "invalid_location":
    case "location_required":
      return "Pavex chưa giao tới phường/xã này.";
    case "invalid_weight":
    case "invalid_dimensions":
    case "shipment_too_large":
      return "Khối lượng hoặc kích thước kiện vượt giới hạn của bảng giá.";
    case "invalid_cod_amount":
      return "Tiền thu hộ COD vượt mức tối đa của bảng giá.";
    case "invalid_declared_value":
      return "Giá trị hàng không hợp lệ.";
    case "service_level_unavailable":
      return "Dịch vụ đã chọn không có cho tuyến này. Hãy chọn dịch vụ khác.";
    case "merchant_cannot_create_orders":
      return "Shop chưa được tạo vận đơn (chưa duyệt hoặc đang tạm ngưng).";
    default:
      return code?.endsWith("_unavailable")
        ? "Hệ thống đang bận, dòng này chưa tạo được. Bấm \"Thử lại các dòng lỗi\" hoặc tải file lên lại: đơn đã tạo không bị tạo trùng."
        : "Không tạo được vận đơn cho dòng này.";
  }
}

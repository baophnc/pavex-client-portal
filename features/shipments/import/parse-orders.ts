import type { Province, Ward } from "@/lib/addresses/contracts";
import type { MerchantPickupAddress } from "@/lib/merchants/contracts";
import { BULK_MAX_ROWS, type BulkOrderRow } from "@/lib/shipments/bulk";
import { isShipmentPhone, normalizeShipmentPhone } from "@/lib/shipments/phone";

/**
 * Turns the "Don hang" sheet of the bulk-order template (public/templates/mau-tao-don-hang-loat.xlsx) into orders
 * the Shipment API accepts, with a plain-Vietnamese reason for every value it cannot use. Pure: the screen loads the
 * catalogue and pickup addresses, this decides.
 */

export const ORDER_SHEET = "Don hang";

/** Column keys in template order; headers are matched by text, so a reordered sheet still reads. */
const COLUMNS = {
  merchantReference: "Mã đơn của shop",
  contactName: "Tên người nhận",
  contactPhone: "SĐT người nhận",
  addressLine: "Địa chỉ (số nhà, đường)",
  province: "Tỉnh/Thành phố",
  ward: "Phường/Xã",
  description: "Nội dung hàng",
  category: "Loại hàng",
  quantity: "Số lượng",
  weightKg: "Khối lượng (kg)",
  lengthCm: "Dài (cm)",
  widthCm: "Rộng (cm)",
  heightCm: "Cao (cm)",
  declaredValue: "Giá trị hàng (₫)",
  codAmount: "Tiền thu hộ COD (₫)",
  serviceLevel: "Dịch vụ",
  payer: "Người trả cước",
  fragile: "Hàng dễ vỡ",
  pickup: "Điểm lấy hàng",
  note: "Ghi chú",
} as const;
type ColumnKey = keyof typeof COLUMNS;
const REQUIRED: ColumnKey[] = ["contactName", "contactPhone", "addressLine", "province", "ward", "description",
  "category", "quantity", "weightKg", "lengthCm", "widthCm", "heightCm", "serviceLevel", "payer"];

const CATEGORIES: Record<string, string> = {
  "tai lieu": "DOCUMENTS", "thoi trang": "APPAREL", "dien tu": "ELECTRONICS", "thuc pham kho": "DRY_FOOD",
  "my pham": "COSMETICS", "gia dung": "HOUSEHOLD", "hang de vo": "FRAGILE_GOODS", khac: "OTHER",
};
const SERVICES: Record<string, BulkOrderRow["serviceLevel"]> = {
  "tieu chuan": "STANDARD", standard: "STANDARD", nhanh: "EXPRESS", express: "EXPRESS",
};
const PAYERS: Record<string, BulkOrderRow["shippingFeePayer"]> = {
  "shop tra": "SENDER", "nguoi gui tra": "SENDER", sender: "SENDER",
  "nguoi nhan tra": "RECIPIENT", recipient: "RECIPIENT",
};

export type CellValue = string | number | boolean | Date | null | undefined;

export type ImportCatalog = {
  provinces: Province[];
  /** Wards of each province the sheet names, loaded by the screen before parsing. */
  wards: Map<string, Ward[]>;
  pickups: MerchantPickupAddress[];
};

export type ParsedRow = {
  rowNumber: number;
  recipientName: string;
  place: string;
  codAmount: number;
  order: BulkOrderRow | null;
  errors: string[];
};

export type ParsedSheet = { rows: ParsedRow[]; error?: string };

/** Lowercase, no diacritics, single spaces: "  TP. Hồ  Chí Minh " and "tp. ho chi minh" are the same name. */
export function fold(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().replace(/\s+/g, " ").trim();
}

function cellText(value: CellValue) {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
}

function headerIndex(header: CellValue[]) {
  const folded = header.map((cell) => fold(cellText(cell).replace(/\*$/, "")));
  const index = new Map<ColumnKey, number>();
  for (const [key, label] of Object.entries(COLUMNS) as [ColumnKey, string][]) {
    const position = folded.indexOf(fold(label));
    if (position >= 0) index.set(key, position);
  }
  return index;
}

/** The provinces the sheet names, so the screen can load just their wards. */
export function provincesInSheet(data: CellValue[][], provinces: Province[]) {
  const index = headerIndex(data[0] ?? []).get("province");
  if (index === undefined) return [];
  const codes = new Set<string>();
  for (const row of data.slice(1)) {
    const province = findProvince(cellText(row[index]), provinces);
    if (province) codes.add(province.code);
  }
  return [...codes];
}

function findProvince(name: string, provinces: Province[]) {
  const wanted = fold(name);
  if (!wanted) return undefined;
  return provinces.find((item) => fold(item.name) === wanted || fold(item.fullName) === wanted);
}

function findWard(name: string, wards: Ward[]) {
  const wanted = fold(name);
  if (!wanted) return undefined;
  return wards.find((item) => fold(item.fullName) === wanted || fold(item.name) === wanted);
}

function number(value: CellValue) {
  if (typeof value === "number") return value;
  const text = cellText(value).replace(",", ".");
  return text === "" ? NaN : Number(text);
}

/** Money as whole VND: 350000, "350.000", "350,000" and "350.000 ₫" all read as 350000; empty is 0. */
function money(value: CellValue) {
  if (typeof value === "number") return value;
  const text = cellText(value).replace(/[₫đ\s]/gi, "");
  if (text === "") return 0;
  return /^\d{1,3}([.,]\d{3})+$|^\d+$/.test(text) ? Number(text.replace(/[.,]/g, "")) : NaN;
}

export function parseOrderSheet(data: CellValue[][], catalog: ImportCatalog): ParsedSheet {
  if (data.length === 0) return { rows: [], error: "File không có dữ liệu." };
  const index = headerIndex(data[0]);
  const missing = REQUIRED.filter((key) => !index.has(key)).map((key) => COLUMNS[key]);
  if (missing.length) {
    return { rows: [], error: `File không đúng mẫu: thiếu cột ${missing.join(", ")}. Hãy tải file mẫu và điền lại.` };
  }
  const defaultPickup = catalog.pickups.find((item) => item.isDefault) ?? catalog.pickups[0];
  const rows: ParsedRow[] = [];
  data.slice(1).forEach((cells, offset) => {
    const value = (key: ColumnKey) => {
      const position = index.get(key);
      return position === undefined ? undefined : cells[position];
    };
    const textOf = (key: ColumnKey) => cellText(value(key));
    if ((Object.keys(COLUMNS) as ColumnKey[]).every((key) => textOf(key) === "")) return;
    const rowNumber = offset + 2;
    const errors: string[] = [];
    const need = (key: ColumnKey) => {
      if (textOf(key) === "") errors.push(`Thiếu ${COLUMNS[key]}.`);
      return textOf(key);
    };
    const tooLong = (key: ColumnKey, max: number) => {
      if (textOf(key).length > max) errors.push(`${COLUMNS[key]} dài quá ${max.toLocaleString("vi-VN")} ký tự.`);
    };

    const contactName = need("contactName");
    tooLong("contactName", 120);
    const rawPhone = need("contactPhone");
    if (rawPhone && !isShipmentPhone(rawPhone)) {
      errors.push("SĐT người nhận phải là số di động Việt Nam 10 chữ số, ví dụ 0912345678.");
    }
    const addressLine = need("addressLine");
    tooLong("addressLine", 500);
    const provinceName = need("province");
    const province = provinceName ? findProvince(provinceName, catalog.provinces) : undefined;
    if (provinceName && !province) errors.push(`Không có tỉnh/thành "${provinceName}". Hãy chọn trong danh sách.`);
    const wardName = need("ward");
    const ward = province && wardName ? findWard(wardName, catalog.wards.get(province.code) ?? []) : undefined;
    if (province && wardName && !ward) errors.push(`"${wardName}" không thuộc ${province.name}. Hãy chọn trong danh sách.`);
    const description = need("description");
    tooLong("description", 500);
    const categoryName = need("category");
    const category = CATEGORIES[fold(categoryName)];
    if (categoryName && !category) errors.push(`Loại hàng "${categoryName}" không có trong danh sách.`);
    const quantity = number(value("quantity"));
    if (textOf("quantity") && !(Number.isInteger(quantity) && quantity >= 1 && quantity <= 10000)) {
      errors.push("Số lượng phải là số nguyên từ 1 đến 10.000.");
    } else if (!textOf("quantity")) errors.push(`Thiếu ${COLUMNS.quantity}.`);
    const sizes = (["weightKg", "lengthCm", "widthCm", "heightCm"] as const).map((key) => {
      const size = number(value(key));
      if (!textOf(key)) errors.push(`Thiếu ${COLUMNS[key]}.`);
      else if (!(Number.isFinite(size) && size > 0)) errors.push(`${COLUMNS[key]} phải là số lớn hơn 0.`);
      return size;
    });
    const declaredValue = money(value("declaredValue"));
    if (!(Number.isSafeInteger(declaredValue) && declaredValue >= 0)) errors.push("Giá trị hàng phải là số tiền nguyên, ví dụ 350000.");
    const codAmount = money(value("codAmount"));
    if (!(Number.isSafeInteger(codAmount) && codAmount >= 0)) errors.push("Tiền thu hộ COD phải là số tiền nguyên, ví dụ 350000.");
    const serviceName = need("serviceLevel");
    const serviceLevel = SERVICES[fold(serviceName)];
    if (serviceName && !serviceLevel) errors.push("Dịch vụ phải là Tiêu chuẩn hoặc Nhanh.");
    const payerName = need("payer");
    const payer = PAYERS[fold(payerName)];
    if (payerName && !payer) errors.push("Người trả cước phải là Shop trả hoặc Người nhận trả.");
    const fragileText = fold(textOf("fragile"));
    if (fragileText && fragileText !== "co" && fragileText !== "khong") errors.push("Hàng dễ vỡ phải là Có hoặc Không.");
    const pickupName = textOf("pickup");
    const pickup = pickupName ? catalog.pickups.find((item) => fold(item.name) === fold(pickupName)) : defaultPickup;
    if (pickupName && !pickup) errors.push(`Không có điểm lấy hàng "${pickupName}" trong tài khoản.`);
    if (!pickupName && !pickup) errors.push("Shop chưa có điểm lấy hàng. Hãy thêm điểm lấy hàng trước.");
    tooLong("merchantReference", 100);
    tooLong("note", 1000);

    const order: BulkOrderRow | null = errors.length || !province || !ward || !category || !serviceLevel || !payer || !pickup
      ? null
      : {
          rowNumber,
          merchantReference: textOf("merchantReference") || undefined,
          pickupAddressId: pickup.id,
          recipient: {
            contactName,
            contactPhone: normalizeShipmentPhone(rawPhone),
            addressLine,
            provinceCode: province.code,
            wardCode: ward.code,
          },
          parcel: {
            description,
            quantity,
            category,
            isFragile: fragileText === "co" || category === "FRAGILE_GOODS",
            weightKg: sizes[0],
            lengthCm: sizes[1],
            widthCm: sizes[2],
            heightCm: sizes[3],
          },
          declaredValue,
          codAmount,
          serviceLevel,
          shippingFeePayer: payer,
          note: textOf("note") || undefined,
        };
    rows.push({
      rowNumber,
      recipientName: contactName,
      place: [ward?.fullName ?? wardName, province?.name ?? provinceName].filter(Boolean).join(", "),
      codAmount: Number.isFinite(codAmount) ? codAmount : 0,
      order,
      errors,
    });
  });
  if (rows.length === 0) return { rows, error: "Sheet \"Don hang\" chưa có đơn nào." };
  if (rows.length > BULK_MAX_ROWS) {
    return { rows: [], error: `Mỗi lần tải lên tối đa ${BULK_MAX_ROWS.toLocaleString("vi-VN")} đơn; file có ${rows.length.toLocaleString("vi-VN")} đơn.` };
  }
  return { rows };
}

/**
 * One key per order from its content, the k-th identical row getting its own: uploading the same rows again (or a
 * corrected file) returns the orders already created instead of booking them twice.
 */
export async function withClientKeys(orders: BulkOrderRow[]): Promise<BulkOrderRow[]> {
  const seen = new Map<string, number>();
  return Promise.all(orders.map(async (order) => {
    const content: Partial<BulkOrderRow> = { ...order };
    delete content.rowNumber;
    delete content.clientKey;
    const canonical = JSON.stringify(content);
    const occurrence = (seen.get(canonical) ?? 0) + 1;
    seen.set(canonical, occurrence);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${canonical}#${occurrence}`));
    const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    return { ...order, clientKey: `x${hex.slice(0, 40)}` };
  }));
}

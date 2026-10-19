import { describe, expect, it } from "vitest";

import type { MerchantPickupAddress } from "@/lib/merchants/contracts";

import { type CellValue, type ImportCatalog, parseOrderSheet, provincesInSheet, withClientKeys } from "./parse-orders";

const HEADER = ["Mã đơn của shop", "Tên người nhận *", "SĐT người nhận *", "Địa chỉ (số nhà, đường) *",
  "Tỉnh/Thành phố *", "Phường/Xã *", "Nội dung hàng *", "Loại hàng *", "Số lượng *", "Khối lượng (kg) *",
  "Dài (cm) *", "Rộng (cm) *", "Cao (cm) *", "Giá trị hàng (₫)", "Tiền thu hộ COD (₫)", "Dịch vụ *",
  "Người trả cước *", "Hàng dễ vỡ", "Điểm lấy hàng", "Ghi chú", "Mã tỉnh (tự tính)"];
const GOOD: CellValue[] = ["SHOP-0001", "Nguyễn Thị Lan", "0912 345 678", "Số 12 ngõ 45 Đội Cấn", "Hà Nội",
  "Phường Ba Đình", "Áo thun cotton", "Thời trang", 2, 0.6, 30, 20, 5, 350000, "350.000", "Tiêu chuẩn",
  "Người nhận trả", "Không", "", "Gọi trước khi giao", "01"];

function pickup(id: string, name: string, isDefault: boolean): MerchantPickupAddress {
  return { id, name, contactName: "Shop", contactPhone: "0900000001", addressLine: "1 Lê Lợi", provinceCode: "01",
    wardCode: "00004", isDefault, createdAt: "", updatedAt: "" };
}

const catalog: ImportCatalog = {
  provinces: [{ code: "01", name: "Hà Nội", fullName: "Thành phố Hà Nội" }, { code: "79", name: "Hồ Chí Minh", fullName: "Thành phố Hồ Chí Minh" }],
  wards: new Map([["01", [{ code: "00004", name: "Ba Đình", fullName: "Phường Ba Đình" }]]]),
  pickups: [pickup("11111111-1111-4111-8111-111111111111", "Kho chính", true),
    pickup("22222222-2222-4222-8222-222222222222", "Kho Cầu Giấy", false)],
};

const sheet = (...rows: CellValue[][]) => [HEADER, ...rows];
const withCell = (column: number, value: CellValue) => GOOD.map((cell, index) => (index === column ? value : cell));

describe("parseOrderSheet", () => {
  it("turns a template row into an order for the Shipment API", () => {
    const { rows, error } = parseOrderSheet(sheet(GOOD), catalog);

    expect(error).toBeUndefined();
    expect(rows[0].errors).toEqual([]);
    expect(rows[0].order).toMatchObject({
      rowNumber: 2,
      merchantReference: "SHOP-0001",
      pickupAddressId: "11111111-1111-4111-8111-111111111111",
      recipient: { contactPhone: "0912345678", provinceCode: "01", wardCode: "00004" },
      parcel: { category: "APPAREL", quantity: 2, isFragile: false, weightKg: 0.6 },
      codAmount: 350000,
      serviceLevel: "STANDARD",
      shippingFeePayer: "RECIPIENT",
    });
  });

  it("matches names without accents or case and picks a named pickup address", () => {
    const row = GOOD.map((cell, index) => ({ 4: "thanh pho ha noi", 5: "ba dinh", 7: "thoi trang", 15: "NHANH",
      16: "shop trả", 18: "kho cầu giấy" } as Record<number, CellValue>)[index] ?? cell);

    const order = parseOrderSheet(sheet(row), catalog).rows[0].order;

    expect(order).toMatchObject({ serviceLevel: "EXPRESS", shippingFeePayer: "SENDER",
      pickupAddressId: "22222222-2222-4222-8222-222222222222", recipient: { wardCode: "00004" } });
  });

  it("explains every value it cannot use, per row", () => {
    const { rows } = parseOrderSheet(sheet(
      withCell(2, "028 3823 4567"),
      withCell(5, "Phường Bến Thành"),
      withCell(9, 0),
      withCell(14, "350k"),
      withCell(18, "Kho không có"),
    ), catalog);

    expect(rows.map((row) => row.order)).toEqual([null, null, null, null, null]);
    expect(rows[0].errors[0]).toContain("SĐT người nhận");
    expect(rows[1].errors[0]).toContain("không thuộc Hà Nội");
    expect(rows[2].errors[0]).toContain("Khối lượng (kg) phải là số lớn hơn 0");
    expect(rows[3].errors[0]).toContain("Tiền thu hộ COD");
    expect(rows[4].errors[0]).toContain("Kho không có");
  });

  it("skips empty rows, keeps sheet row numbers and refuses a sheet that is not the template", () => {
    expect(parseOrderSheet(sheet([], GOOD), catalog).rows.map((row) => row.rowNumber)).toEqual([3]);
    expect(parseOrderSheet([["Tên", "SĐT"], ["A", "0912345678"]], catalog).error).toContain("File không đúng mẫu");
    expect(parseOrderSheet(sheet([]), catalog).error).toContain("chưa có đơn nào");
  });

  it("lists the provinces whose wards must be loaded", () => {
    expect(provincesInSheet(sheet(GOOD, withCell(4, "Hồ Chí Minh"), withCell(4, "Atlantis")), catalog.provinces))
      .toEqual(["01", "79"]);
  });
});

describe("withClientKeys", () => {
  it("gives the same row the same key on every upload and identical rows in one file their own", async () => {
    const order = parseOrderSheet(sheet(GOOD), catalog).rows[0].order!;

    const first = await withClientKeys([order, { ...order, rowNumber: 3 }]);
    const again = await withClientKeys([{ ...order, rowNumber: 7 }]);

    expect(first[0].clientKey).toMatch(/^x[0-9a-f]{40}$/);
    expect(first[1].clientKey).not.toEqual(first[0].clientKey);
    expect(again[0].clientKey).toEqual(first[0].clientKey);
  });
});

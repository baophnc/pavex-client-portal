import type { PricingOption } from "@/lib/pricing/contracts";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function formatVnd(value: number) {
  return currencyFormatter.format(value);
}

function FeeRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-bold tabular-nums">{formatVnd(value)}</dd>
    </div>
  );
}

export function PricingFeeBreakdown({ option }: { option: PricingOption }) {
  // Pricing rounds the total up to the next 1,000 VND, so it can exceed the itemised fees.
  const rounding = option.total - (
    option.baseFee + option.additionalWeightFee + option.areaSurcharge + option.codFee + option.insuranceFee
  );
  return (
    <dl className="grid gap-2.5">
      <FeeRow label="Phí cơ bản" value={option.baseFee} />
      <FeeRow label="Phí khối lượng tăng thêm" value={option.additionalWeightFee} />
      <FeeRow label="Phụ phí khu vực" value={option.areaSurcharge} />
      <FeeRow label="Phí dịch vụ thu hộ" value={option.codFee} />
      <FeeRow label="Phí bảo hiểm" value={option.insuranceFee} />
      {rounding !== 0 ? <FeeRow label="Làm tròn lên 1.000 ₫" value={rounding} /> : null}
      <div className="mt-1 flex items-center justify-between gap-4 border-t pt-3 text-sm">
        <dt className="font-black">Tổng cước</dt>
        <dd className="font-heading text-base font-black text-primary tabular-nums">
          {formatVnd(option.total)}
        </dd>
      </div>
    </dl>
  );
}

export function PricingAmountsSummary({
  codAmount,
  declaredValue,
  option,
}: {
  codAmount: number;
  declaredValue: number;
  option?: PricingOption | null;
}) {
  if (codAmount <= 0 && declaredValue <= 0) return null;

  return (
    <div className="grid gap-3 rounded-2xl border bg-background p-4 sm:grid-cols-2">
      <div>
        <p className="text-xs font-semibold text-muted-foreground">Số tiền cần thu hộ</p>
        <p className="mt-1 font-heading text-lg font-black tabular-nums">
          {formatVnd(codAmount)}
        </p>
        {option && codAmount > 0 ? (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Phí dịch vụ thu hộ: <strong className="text-foreground">{formatVnd(option.codFee)}</strong>.
            {option.codFee === 0
              ? " Mức thu hộ này hiện không phát sinh phí dịch vụ theo bảng giá đang áp dụng."
              : " Khoản thu hộ không được cộng trực tiếp vào tổng cước."}
          </p>
        ) : codAmount > 0 ? (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Tiền thu hộ là khoản Pavex thu từ người nhận, không phải cước vận chuyển.
          </p>
        ) : null}
      </div>
      <div>
        <p className="text-xs font-semibold text-muted-foreground">Giá trị khai báo</p>
        <p className="mt-1 font-heading text-lg font-black tabular-nums">
          {formatVnd(declaredValue)}
        </p>
        {option && declaredValue > 0 && option.insuranceFee === 0 ? (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Mức giá trị này hiện chưa phát sinh phí bảo hiểm theo bảng giá đang áp dụng.
          </p>
        ) : declaredValue > 0 ? (
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Dùng để áp dụng chính sách bảo hiểm và giới hạn giá trị hàng hóa.
          </p>
        ) : null}
      </div>
    </div>
  );
}

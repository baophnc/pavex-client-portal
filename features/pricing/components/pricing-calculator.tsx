"use client";

import {
  AlertCircleIcon,
  BoxIcon,
  CalculatorIcon,
  CheckCircle2Icon,
  Clock3Icon,
  InfoIcon,
  LoaderCircleIcon,
  MapPinIcon,
  PackageCheckIcon,
  SparklesIcon,
  TruckIcon,
  ZapIcon,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AddressRequestError,
  getProvinces,
  getWards,
} from "@/features/addresses/api/addresses";
import {
  PricingRequestError,
  requestPricingQuote,
} from "@/features/pricing/api/pricing";
import type { Province, Ward } from "@/lib/addresses/contracts";
import type {
  LaneType,
  PricingOption,
  PricingQuote,
} from "@/lib/pricing/contracts";
import { cn } from "@/lib/utils";

type FormValues = {
  originProvinceCode: string;
  originWardCode: string;
  destinationProvinceCode: string;
  destinationWardCode: string;
  weightKg: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
  codAmount: string;
  declaredValue: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  originProvinceCode: "",
  originWardCode: "",
  destinationProvinceCode: "",
  destinationWardCode: "",
  weightKg: "1",
  lengthCm: "20",
  widthCm: "15",
  heightCm: "10",
  codAmount: "0",
  declaredValue: "0",
};

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 2,
});

const laneLabels: Record<LaneType, string> = {
  Local: "Nội tỉnh / thành",
  Regional: "Nội vùng",
  National: "Liên vùng",
};

function parseNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.originProvinceCode) {
    errors.originProvinceCode = "Chọn tỉnh/thành gửi.";
  }
  if (!values.originWardCode) {
    errors.originWardCode = "Chọn phường/xã gửi.";
  }
  if (!values.destinationProvinceCode) {
    errors.destinationProvinceCode = "Chọn tỉnh/thành nhận.";
  }
  if (!values.destinationWardCode) {
    errors.destinationWardCode = "Chọn phường/xã nhận.";
  }

  const weight = parseNumber(values.weightKg);
  if (!(weight > 0 && weight <= 30)) {
    errors.weightKg = "Cân nặng phải lớn hơn 0 và không quá 30 kg.";
  }

  for (const field of ["lengthCm", "widthCm", "heightCm"] as const) {
    const dimension = parseNumber(values[field]);
    if (!(dimension > 0 && dimension <= 200)) {
      errors[field] = "Kích thước phải từ trên 0 đến 200 cm.";
    }
  }

  const cod = parseNumber(values.codAmount);
  if (!(cod >= 0 && cod <= 20_000_000)) {
    errors.codAmount = "Tiền thu hộ phải từ 0 đến 20 triệu đồng.";
  }

  const declaredValue = parseNumber(values.declaredValue);
  if (!(declaredValue >= 0 && declaredValue <= 20_000_000)) {
    errors.declaredValue = "Giá trị hàng phải từ 0 đến 20 triệu đồng.";
  }

  return errors;
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

function LocationFields({
  kind,
  provinces,
  wards,
  provinceCode,
  wardCode,
  provinceError,
  wardError,
  isLoadingWards,
  disabled,
  onProvinceChange,
  onWardChange,
}: {
  kind: "origin" | "destination";
  provinces: Province[];
  wards: Ward[];
  provinceCode: string;
  wardCode: string;
  provinceError?: string;
  wardError?: string;
  isLoadingWards: boolean;
  disabled: boolean;
  onProvinceChange: (value: string) => void;
  onWardChange: (value: string) => void;
}) {
  const isOrigin = kind === "origin";
  const prefix = isOrigin ? "origin" : "destination";

  return (
    <fieldset className="rounded-2xl border bg-background p-4 sm:p-5">
      <legend className="sr-only">
        {isOrigin ? "Địa điểm gửi" : "Địa điểm nhận"}
      </legend>
      <div className="mb-4 flex items-center gap-3">
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-xl",
            isOrigin
              ? "bg-primary/10 text-primary"
              : "bg-brand-accent/22 text-brand-accent-foreground",
          )}
        >
          <MapPinIcon className="size-4.5" />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {isOrigin ? "Điểm đi" : "Điểm đến"}
          </p>
          <p className="text-sm font-black">
            {isOrigin ? "Gửi từ đâu?" : "Giao đến đâu?"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`${prefix}-province`}>Tỉnh / Thành phố</Label>
          <select
            id={`${prefix}-province`}
            value={provinceCode}
            disabled={disabled}
            className={selectClassName}
            aria-invalid={provinceError ? true : undefined}
            onChange={(event) => onProvinceChange(event.target.value)}
          >
            <option value="">Chọn tỉnh/thành</option>
            {provinces.map((province) => (
              <option key={province.code} value={province.code}>
                {province.fullName}
              </option>
            ))}
          </select>
          <FieldError message={provinceError} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${prefix}-ward`}>Phường / Xã</Label>
          <select
            id={`${prefix}-ward`}
            value={wardCode}
            disabled={disabled || !provinceCode || isLoadingWards}
            className={selectClassName}
            aria-invalid={wardError ? true : undefined}
            onChange={(event) => onWardChange(event.target.value)}
          >
            <option value="">
              {isLoadingWards ? "Đang tải…" : "Chọn phường/xã"}
            </option>
            {wards.map((ward) => (
              <option key={ward.code} value={ward.code}>
                {ward.fullName}
              </option>
            ))}
          </select>
          <FieldError message={wardError} />
        </div>
      </div>
    </fieldset>
  );
}

function FeeRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-bold tabular-nums">{currencyFormatter.format(value)}</dd>
    </div>
  );
}

function QuoteOptionCard({ option }: { option: PricingOption }) {
  const isExpress = option.serviceLevel === "Express";
  const Icon = isExpress ? ZapIcon : TruckIcon;
  const title = isExpress ? "Pavex Express" : "Pavex Standard";
  const description = isExpress
    ? "Ưu tiên xử lý và rút ngắn thời gian giao."
    : "Chi phí tối ưu cho nhu cầu giao hàng thông thường.";

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-background p-5 shadow-sm",
        isExpress && "border-primary/25 shadow-primary/8",
      )}
    >
      {isExpress ? (
        <span className="absolute top-0 right-0 rounded-bl-xl bg-primary px-3 py-1.5 text-[0.65rem] font-black tracking-[0.1em] text-primary-foreground uppercase">
          Nhanh nhất
        </span>
      ) : null}

      <div className="flex items-start gap-3 pr-16">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl",
            isExpress
              ? "bg-primary/10 text-primary"
              : "bg-muted text-foreground",
          )}
        >
          <Icon className="size-5" />
        </span>
        <div>
          <h3 className="font-heading text-lg font-black">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-b pb-5">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">Tổng tạm tính</p>
          <p className="mt-1 font-heading text-2xl font-black tracking-tight text-primary tabular-nums">
            {currencyFormatter.format(option.total)}
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-bold">
          <Clock3Icon className="size-3.5" />
          {option.estimatedMinDays === 0
            ? `Trong ngày – ${option.estimatedMaxDays} ngày`
            : `${option.estimatedMinDays}–${option.estimatedMaxDays} ngày`}
        </div>
      </div>

      <dl className="mt-5 grid gap-2.5">
        <FeeRow label="Cước cơ bản" value={option.baseFee} />
        <FeeRow label="Phụ phí cân nặng" value={option.additionalWeightFee} />
        <FeeRow label="Phụ phí khu vực" value={option.areaSurcharge} />
        <FeeRow label="Phí thu hộ COD" value={option.codFee} />
        <FeeRow label="Phí bảo hiểm" value={option.insuranceFee} />
      </dl>
    </article>
  );
}

function QuoteResult({ quote }: { quote: PricingQuote }) {
  return (
    <section aria-live="polite" className="rounded-3xl border bg-card p-5 shadow-xl shadow-primary/[0.04] sm:p-6">
      <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2Icon className="size-5" />
          </span>
          <div>
            <p className="text-xs font-black tracking-[0.12em] text-emerald-700 uppercase">
              Đã tính cước
            </p>
            <h2 className="mt-1 font-heading text-xl font-black">
              Chọn dịch vụ phù hợp
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tuyến {laneLabels[quote.lane]} · Bảng giá {quote.rateVersion}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-muted/70 px-4 py-3 text-sm">
          <p className="text-xs text-muted-foreground">Trọng lượng tính cước</p>
          <p className="mt-0.5 font-black tabular-nums">
            {numberFormatter.format(quote.chargeableWeightKg)} kg
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {quote.options.map((option) => (
          <QuoteOptionCard key={option.quoteId} option={option} />
        ))}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-muted/55 px-4 py-3 text-xs leading-5 text-muted-foreground">
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        <p>
          Báo giá có hiệu lực đến{" "}
          <strong className="text-foreground">
            {new Intl.DateTimeFormat("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(quote.expiresAt))}
          </strong>
          . Giá đã gồm phụ phí nhiên liệu và thuế; vận đơn thực tế sẽ được kiểm tra lại khi khởi tạo.
        </p>
      </div>
    </section>
  );
}

export function PricingCalculator() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [originWards, setOriginWards] = useState<Ward[]>([]);
  const [destinationWards, setDestinationWards] = useState<Ward[]>([]);
  const [originWardsLoading, setOriginWardsLoading] = useState(false);
  const [destinationWardsLoading, setDestinationWardsLoading] = useState(false);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [quote, setQuote] = useState<PricingQuote | null>(null);

  useEffect(() => {
    let cancelled = false;

    void getProvinces()
      .then((items) => {
        if (!cancelled) {
          setProvinces(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setFormError(
            error instanceof AddressRequestError
              ? error.message
              : "Không thể tải danh sách tỉnh/thành.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingLocations(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function updateValue<Key extends keyof FormValues>(
    field: Key,
    value: FormValues[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setQuote(null);
  }

  async function changeOriginProvince(provinceCode: string) {
    setValues((current) => ({
      ...current,
      originProvinceCode: provinceCode,
      originWardCode: "",
    }));
    setOriginWards([]);
    setFieldErrors((current) => ({
      ...current,
      originProvinceCode: undefined,
      originWardCode: undefined,
    }));
    setQuote(null);

    if (!provinceCode) {
      return;
    }

    setOriginWardsLoading(true);
    setFormError(null);
    try {
      setOriginWards(await getWards(provinceCode));
    } catch (error) {
      setFormError(
        error instanceof AddressRequestError
          ? error.message
          : "Không thể tải danh sách phường/xã gửi.",
      );
    } finally {
      setOriginWardsLoading(false);
    }
  }

  async function changeDestinationProvince(provinceCode: string) {
    setValues((current) => ({
      ...current,
      destinationProvinceCode: provinceCode,
      destinationWardCode: "",
    }));
    setDestinationWards([]);
    setFieldErrors((current) => ({
      ...current,
      destinationProvinceCode: undefined,
      destinationWardCode: undefined,
    }));
    setQuote(null);

    if (!provinceCode) {
      return;
    }

    setDestinationWardsLoading(true);
    setFormError(null);
    try {
      setDestinationWards(await getWards(provinceCode));
    } catch (error) {
      setFormError(
        error instanceof AddressRequestError
          ? error.message
          : "Không thể tải danh sách phường/xã nhận.",
      );
    } finally {
      setDestinationWardsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const errors = validate(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      setQuote(null);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    try {
      const nextQuote = await requestPricingQuote({
        originProvinceCode: values.originProvinceCode,
        originWardCode: values.originWardCode,
        destinationProvinceCode: values.destinationProvinceCode,
        destinationWardCode: values.destinationWardCode,
        weightKg: parseNumber(values.weightKg),
        lengthCm: parseNumber(values.lengthCm),
        widthCm: parseNumber(values.widthCm),
        heightCm: parseNumber(values.heightCm),
        codAmount: parseNumber(values.codAmount),
        declaredValue: parseNumber(values.declaredValue),
      });
      setQuote(nextQuote);
    } catch (error) {
      setQuote(null);
      setFormError(
        error instanceof PricingRequestError
          ? error.message
          : "Chưa thể tính cước. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const disabled = isSubmitting || isLoadingLocations;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="rounded-3xl border bg-card p-5 shadow-xl shadow-primary/[0.04] sm:p-6"
      >
        <div className="flex items-start gap-3 border-b pb-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <CalculatorIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-xl font-black">Thông tin kiện hàng</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Chọn địa điểm và nhập kích thước để nhận hai phương án cước.
            </p>
          </div>
        </div>

        {formError ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/[0.05] px-3.5 py-3 text-sm leading-6 text-destructive"
          >
            <AlertCircleIcon className="mt-1 size-4 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <div className="mt-5 grid gap-4">
          <LocationFields
            kind="origin"
            provinces={provinces}
            wards={originWards}
            provinceCode={values.originProvinceCode}
            wardCode={values.originWardCode}
            provinceError={fieldErrors.originProvinceCode}
            wardError={fieldErrors.originWardCode}
            isLoadingWards={originWardsLoading}
            disabled={disabled}
            onProvinceChange={(value) => void changeOriginProvince(value)}
            onWardChange={(value) => updateValue("originWardCode", value)}
          />
          <LocationFields
            kind="destination"
            provinces={provinces}
            wards={destinationWards}
            provinceCode={values.destinationProvinceCode}
            wardCode={values.destinationWardCode}
            provinceError={fieldErrors.destinationProvinceCode}
            wardError={fieldErrors.destinationWardCode}
            isLoadingWards={destinationWardsLoading}
            disabled={disabled}
            onProvinceChange={(value) => void changeDestinationProvince(value)}
            onWardChange={(value) => updateValue("destinationWardCode", value)}
          />
        </div>

        <fieldset className="mt-4 rounded-2xl border bg-background p-4 sm:p-5">
          <legend className="sr-only">Cân nặng và kích thước</legend>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
              <BoxIcon className="size-4.5" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
                Kiện hàng
              </p>
              <p className="text-sm font-black">Cân nặng & kích thước</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="quote-weight">Cân nặng thực (kg)</Label>
              <Input
                id="quote-weight"
                type="number"
                inputMode="decimal"
                min="0.1"
                max="30"
                step="0.1"
                value={values.weightKg}
                disabled={disabled}
                className="h-11 rounded-xl px-3.5"
                aria-invalid={fieldErrors.weightKg ? true : undefined}
                onChange={(event) => updateValue("weightKg", event.target.value)}
              />
              <FieldError message={fieldErrors.weightKg} />
            </div>

            <div className="grid gap-2">
              <Label>Kích thước D × R × C (cm)</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["lengthCm", "widthCm", "heightCm"] as const).map(
                  (field, index) => (
                    <Input
                      key={field}
                      aria-label={["Chiều dài", "Chiều rộng", "Chiều cao"][index]}
                      type="number"
                      inputMode="decimal"
                      min="0.1"
                      max="200"
                      step="0.1"
                      value={values[field]}
                      disabled={disabled}
                      className="h-11 rounded-xl px-3"
                      aria-invalid={fieldErrors[field] ? true : undefined}
                      onChange={(event) => updateValue(field, event.target.value)}
                    />
                  ),
                )}
              </div>
              <FieldError
                message={
                  fieldErrors.lengthCm ||
                  fieldErrors.widthCm ||
                  fieldErrors.heightCm
                }
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="mt-4 rounded-2xl border bg-background p-4 sm:p-5">
          <legend className="sr-only">Dịch vụ cộng thêm</legend>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <PackageCheckIcon className="size-4.5" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
                Tuỳ chọn
              </p>
              <p className="text-sm font-black">Thu hộ & bảo hiểm</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="quote-cod">Tiền thu hộ COD (đ)</Label>
              <Input
                id="quote-cod"
                type="number"
                inputMode="numeric"
                min="0"
                max="20000000"
                step="1000"
                value={values.codAmount}
                disabled={disabled}
                className="h-11 rounded-xl px-3.5"
                aria-invalid={fieldErrors.codAmount ? true : undefined}
                onChange={(event) => updateValue("codAmount", event.target.value)}
              />
              <FieldError message={fieldErrors.codAmount} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="quote-declared-value">Giá trị hàng hoá (đ)</Label>
              <Input
                id="quote-declared-value"
                type="number"
                inputMode="numeric"
                min="0"
                max="20000000"
                step="1000"
                value={values.declaredValue}
                disabled={disabled}
                className="h-11 rounded-xl px-3.5"
                aria-invalid={fieldErrors.declaredValue ? true : undefined}
                onChange={(event) =>
                  updateValue("declaredValue", event.target.value)
                }
              />
              <FieldError message={fieldErrors.declaredValue} />
            </div>
          </div>
        </fieldset>

        <Button
          type="submit"
          size="lg"
          disabled={disabled || originWardsLoading || destinationWardsLoading}
          className="mt-5 h-12 w-full rounded-xl text-base font-black shadow-lg shadow-primary/15"
        >
          {isSubmitting ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <SparklesIcon />
          )}
          {isSubmitting ? "Đang tính cước…" : "Tính cước ngay"}
        </Button>
      </form>

      <div className="lg:sticky lg:top-24">
        {quote ? (
          <QuoteResult quote={quote} />
        ) : (
          <section className="relative overflow-hidden rounded-3xl border bg-utility p-6 text-primary-foreground shadow-xl sm:p-8">
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-20 size-64 rounded-full bg-primary/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 -left-20 size-56 rounded-full bg-brand-accent/18 blur-3xl"
            />
            <div className="relative">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10">
                <TruckIcon className="size-6" />
              </span>
              <p className="mt-8 text-xs font-black tracking-[0.14em] text-primary-foreground/65 uppercase">
                Báo giá minh bạch
              </p>
              <h2 className="mt-2 max-w-md font-heading text-2xl font-black tracking-tight sm:text-3xl">
                Thấy rõ từng khoản phí trước khi gửi.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-primary-foreground/70">
                Pavex so sánh Standard và Express trên cùng một kiện hàng, bao gồm cân nặng quy đổi, phụ phí khu vực, COD và bảo hiểm.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {[
                  ["0,5 kg", "Bước làm tròn"],
                  ["30 phút", "Hiệu lực báo giá"],
                  ["2 gói", "Standard & Express"],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                    <p className="font-heading text-lg font-black">{value}</p>
                    <p className="mt-1 text-xs text-primary-foreground/60">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <div className="flex items-center gap-2 text-sm font-black">
                  <InfoIcon className="size-4" />
                  Cách tính trọng lượng
                </div>
                <p className="mt-3 text-sm leading-6 text-primary-foreground/70">
                  Trọng lượng quy đổi = Dài × Rộng × Cao ÷ 5.000. Pavex lấy số lớn hơn giữa cân nặng thực và quy đổi, rồi làm tròn lên mỗi 0,5 kg.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

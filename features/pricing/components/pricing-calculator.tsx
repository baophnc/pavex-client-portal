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
  PlusIcon,
  RotateCcwIcon,
  SparklesIcon,
  Trash2Icon,
  TruckIcon,
  ZapIcon,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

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
  PricingParcelInput,
  PricingQuote,
} from "@/lib/pricing/contracts";
import { cn } from "@/lib/utils";

type FormValues = {
  originProvinceCode: string;
  originWardCode: string;
  destinationProvinceCode: string;
  destinationWardCode: string;
  codAmount: string;
  declaredValue: string;
};

type ParcelDraft = {
  id: string;
  weightKg: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;
type ParcelField = keyof Omit<ParcelDraft, "id">;
type ParcelErrors = Record<string, Partial<Record<ParcelField, string>>>;

const initialValues: FormValues = {
  originProvinceCode: "",
  originWardCode: "",
  destinationProvinceCode: "",
  destinationWardCode: "",
  codAmount: "0",
  declaredValue: "0",
};

function createParcel(id: string): ParcelDraft {
  return {
    id,
    weightKg: "1",
    lengthCm: "20",
    widthCm: "15",
    heightCm: "10",
  };
}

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

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  hour: "2-digit",
  minute: "2-digit",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const laneLabels: Record<LaneType, string> = {
  Local: "Cùng vùng phục vụ",
  Regional: "Cùng vùng mạng lưới",
  National: "Khác vùng mạng lưới",
};

function parseNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function validate(
  values: FormValues,
  parcels: ParcelDraft[],
): { fields: FieldErrors; parcels: ParcelErrors } {
  const fields: FieldErrors = {};
  const parcelErrors: ParcelErrors = {};

  if (!values.originProvinceCode) {
    fields.originProvinceCode = "Chọn tỉnh/thành gửi.";
  }
  if (!values.originWardCode) {
    fields.originWardCode = "Chọn phường/xã gửi.";
  }
  if (!values.destinationProvinceCode) {
    fields.destinationProvinceCode = "Chọn tỉnh/thành nhận.";
  }
  if (!values.destinationWardCode) {
    fields.destinationWardCode = "Chọn phường/xã nhận.";
  }

  const cod = parseNumber(values.codAmount);
  if (!(cod >= 0 && Number.isSafeInteger(cod))) {
    fields.codAmount = "Tiền thu hộ phải là số nguyên không âm.";
  }

  const declaredValue = parseNumber(values.declaredValue);
  if (!(declaredValue >= 0 && Number.isSafeInteger(declaredValue))) {
    fields.declaredValue = "Giá trị hàng phải là số nguyên không âm.";
  }

  if (parcels.length < 1 || parcels.length > 20) {
    return { fields, parcels: parcelErrors };
  }

  parcels.forEach((parcel) => {
    const errors: Partial<Record<ParcelField, string>> = {};
    const weight = parseNumber(parcel.weightKg);
    if (!(weight > 0)) {
      errors.weightKg = "Cân nặng phải lớn hơn 0.";
    }

    for (const field of ["lengthCm", "widthCm", "heightCm"] as const) {
      const dimension = parseNumber(parcel[field]);
      if (!(dimension > 0)) {
        errors[field] = "Kích thước phải lớn hơn 0.";
      }
    }

    if (Object.keys(errors).length > 0) {
      parcelErrors[parcel.id] = errors;
    }
  });

  return { fields, parcels: parcelErrors };
}

function hasValidationErrors(fields: FieldErrors, parcels: ParcelErrors) {
  return Object.keys(fields).length > 0 || Object.keys(parcels).length > 0;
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

function QuoteOptionCard({ option, expired }: { option: PricingOption; expired: boolean }) {
  const isExpress = option.serviceLevel === "Express";
  const Icon = isExpress ? ZapIcon : TruckIcon;
  const title = isExpress ? "Nhanh" : "Tiêu chuẩn";
  const description = isExpress
    ? "Ưu tiên thời gian xử lý và vận chuyển."
    : "Cân bằng chi phí cho nhu cầu giao hàng thông thường.";

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-background p-5 shadow-sm",
        isExpress && "border-primary/25 shadow-primary/8",
        expired && "opacity-70",
      )}
    >
      {isExpress ? (
        <span className="absolute top-0 right-0 rounded-bl-xl bg-primary px-3 py-1.5 text-[0.65rem] font-black tracking-[0.1em] text-primary-foreground uppercase">
          Nhanh hơn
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
          <p className="text-xs font-semibold text-muted-foreground">Tổng cước</p>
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
        <FeeRow label="Phần cân thêm" value={option.additionalWeightFee} />
        <FeeRow label="Phụ phí khu vực" value={option.areaSurcharge} />
        <FeeRow label="Phí thu hộ COD" value={option.codFee} />
        <FeeRow label="Phí bảo hiểm" value={option.insuranceFee} />
      </dl>
    </article>
  );
}

function QuoteExpiry({ expiresAt }: { expiresAt: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const expiresAtMs = new Date(expiresAt).getTime();
  const remainingMs = Number.isFinite(expiresAtMs)
    ? Math.max(0, expiresAtMs - now)
    : 0;
  const expired = remainingMs <= 0;
  const totalSeconds = Math.ceil(remainingMs / 1_000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return (
    <span className={cn("font-bold", expired && "text-destructive")}>
      {expired
        ? "Đã hết hiệu lực"
        : `Còn ${minutes}:${String(seconds).padStart(2, "0")}`}
    </span>
  );
}

function QuoteResult({
  quote,
  routeLabel,
  onRequote,
}: {
  quote: PricingQuote;
  routeLabel: string;
  onRequote: () => void;
}) {
  const expiresAtMs = new Date(quote.expiresAt).getTime();
  const [expired, setExpired] = useState(() =>
    Number.isFinite(expiresAtMs) ? expiresAtMs <= Date.now() : true,
  );

  useEffect(() => {
    if (!Number.isFinite(expiresAtMs)) return;
    const delay = Math.max(0, expiresAtMs - Date.now());
    const timeout = window.setTimeout(() => setExpired(true), delay + 50);
    return () => window.clearTimeout(timeout);
  }, [expiresAtMs]);

  return (
    <section
      aria-live="polite"
      className="rounded-3xl border bg-card p-5 shadow-xl shadow-primary/[0.04] sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-2xl",
              expired
                ? "bg-destructive/10 text-destructive"
                : "bg-emerald-100 text-emerald-700",
            )}
          >
            {expired ? (
              <Clock3Icon className="size-5" />
            ) : (
              <CheckCircle2Icon className="size-5" />
            )}
          </span>
          <div>
            <p
              className={cn(
                "text-xs font-black tracking-[0.12em] uppercase",
                expired ? "text-destructive" : "text-emerald-700",
              )}
            >
              {expired ? "Báo giá đã hết hạn" : "Đã tính cước"}
            </p>
            <h2 className="mt-1 font-heading text-xl font-black">
              {routeLabel || "Chọn dịch vụ phù hợp"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {laneLabels[quote.lane]} · {quote.parcelCount} kiện
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-muted/70 px-4 py-3 text-sm">
          <p className="text-xs text-muted-foreground">Hiệu lực báo giá</p>
          <p className="mt-0.5">
            <QuoteExpiry expiresAt={quote.expiresAt} />
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-muted/55 p-4 text-center">
        <div>
          <p className="text-[0.68rem] font-bold tracking-wide text-muted-foreground uppercase">
            Thực tế
          </p>
          <p className="mt-1 font-black tabular-nums">
            {numberFormatter.format(quote.actualWeightKg)} kg
          </p>
        </div>
        <div className="border-x px-2">
          <p className="text-[0.68rem] font-bold tracking-wide text-muted-foreground uppercase">
            Quy đổi
          </p>
          <p className="mt-1 font-black tabular-nums">
            {numberFormatter.format(quote.volumetricWeightKg)} kg
          </p>
        </div>
        <div>
          <p className="text-[0.68rem] font-bold tracking-wide text-muted-foreground uppercase">
            Tính cước
          </p>
          <p className="mt-1 font-black text-primary tabular-nums">
            {numberFormatter.format(quote.chargeableWeightKg)} kg
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {quote.options.map((option) => (
          <QuoteOptionCard
            key={option.quoteId}
            option={option}
            expired={expired}
          />
        ))}
      </div>

      <div className="mt-5 rounded-xl bg-muted/55 px-4 py-3 text-xs leading-5 text-muted-foreground">
        <div className="flex items-start gap-2">
          <InfoIcon className="mt-0.5 size-4 shrink-0" />
          <p>
            Báo giá dùng bảng giá <strong className="text-foreground">{quote.rateVersion}</strong>{" "}
            và có hiệu lực đến{" "}
            <strong className="text-foreground">
              {dateTimeFormatter.format(new Date(quote.expiresAt))}
            </strong>
            . Tổng cước là tổng các khoản được liệt kê trên từng dịch vụ; hệ thống không tự cộng thêm khoản phí không xuất hiện trong chi tiết này.
          </p>
        </div>
      </div>

      {expired ? (
        <Button
          type="button"
          variant="outline"
          className="mt-4 h-11 w-full rounded-xl font-black"
          onClick={onRequote}
        >
          <RotateCcwIcon />
          Tính lại cước
        </Button>
      ) : null}
    </section>
  );
}

function ParcelEditor({
  parcel,
  index,
  errors,
  canRemove,
  disabled,
  onChange,
  onRemove,
}: {
  parcel: ParcelDraft;
  index: number;
  errors?: Partial<Record<ParcelField, string>>;
  canRemove: boolean;
  disabled: boolean;
  onChange: (field: ParcelField, value: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-2xl border bg-background p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
            <BoxIcon className="size-4.5" />
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-muted-foreground uppercase">
              Kiện {index + 1}
            </p>
            <p className="text-sm font-black">Cân nặng & kích thước</p>
          </div>
        </div>

        {canRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            className="text-destructive hover:text-destructive"
            onClick={onRemove}
          >
            <Trash2Icon />
            Xóa
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`quote-weight-${parcel.id}`}>Cân nặng thực (kg)</Label>
          <Input
            id={`quote-weight-${parcel.id}`}
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.1"
            value={parcel.weightKg}
            disabled={disabled}
            className="h-11 rounded-xl px-3.5"
            aria-invalid={errors?.weightKg ? true : undefined}
            onChange={(event) => onChange("weightKg", event.target.value)}
          />
          <FieldError message={errors?.weightKg} />
        </div>

        <div className="grid gap-2">
          <Label>Kích thước D × R × C (cm)</Label>
          <div className="grid grid-cols-3 gap-2">
            {(["lengthCm", "widthCm", "heightCm"] as const).map(
              (field, dimensionIndex) => (
                <Input
                  key={field}
                  aria-label={
                    ["Chiều dài", "Chiều rộng", "Chiều cao"][dimensionIndex]
                  }
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.1"
                  value={parcel[field]}
                  disabled={disabled}
                  className="h-11 rounded-xl px-3"
                  aria-invalid={errors?.[field] ? true : undefined}
                  onChange={(event) => onChange(field, event.target.value)}
                />
              ),
            )}
          </div>
          <FieldError
            message={errors?.lengthCm || errors?.widthCm || errors?.heightCm}
          />
        </div>
      </div>
    </div>
  );
}

export function PricingCalculator() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [parcels, setParcels] = useState<ParcelDraft[]>([
    createParcel("parcel-1"),
  ]);
  const nextParcelId = useRef(2);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [originWards, setOriginWards] = useState<Ward[]>([]);
  const [destinationWards, setDestinationWards] = useState<Ward[]>([]);
  const [originWardsLoading, setOriginWardsLoading] = useState(false);
  const [destinationWardsLoading, setDestinationWardsLoading] = useState(false);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [parcelErrors, setParcelErrors] = useState<ParcelErrors>({});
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

  function invalidateQuote() {
    setQuote(null);
  }

  function updateValue<Key extends keyof FormValues>(
    field: Key,
    value: FormValues[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    invalidateQuote();
  }

  function updateParcel(id: string, field: ParcelField, value: string) {
    setParcels((current) =>
      current.map((parcel) =>
        parcel.id === id ? { ...parcel, [field]: value } : parcel,
      ),
    );
    setParcelErrors((current) => ({
      ...current,
      [id]: { ...current[id], [field]: undefined },
    }));
    invalidateQuote();
  }

  function addParcel() {
    if (parcels.length >= 20) return;
    const id = `parcel-${nextParcelId.current}`;
    nextParcelId.current += 1;
    setParcels((current) => [...current, createParcel(id)]);
    invalidateQuote();
  }

  function removeParcel(id: string) {
    if (parcels.length <= 1) return;
    setParcels((current) => current.filter((parcel) => parcel.id !== id));
    setParcelErrors((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    invalidateQuote();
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
    invalidateQuote();

    if (!provinceCode) return;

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
    invalidateQuote();

    if (!provinceCode) return;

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

  function currentRouteLabel() {
    const originWard = originWards.find(
      (ward) => ward.code === values.originWardCode,
    );
    const destinationWard = destinationWards.find(
      (ward) => ward.code === values.destinationWardCode,
    );
    const originProvince = provinces.find(
      (province) => province.code === values.originProvinceCode,
    );
    const destinationProvince = provinces.find(
      (province) => province.code === values.destinationProvinceCode,
    );

    const origin = originWard?.name || originProvince?.name || "Điểm gửi";
    const destination =
      destinationWard?.name || destinationProvince?.name || "Điểm nhận";
    return `${origin} → ${destination}`;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const errors = validate(values, parcels);
    if (hasValidationErrors(errors.fields, errors.parcels)) {
      setFieldErrors(errors.fields);
      setParcelErrors(errors.parcels);
      setFormError(null);
      setQuote(null);
      return;
    }

    if (parcels.length < 1 || parcels.length > 20) {
      setFormError("Mỗi báo giá cần từ 1 đến 20 kiện hàng.");
      setQuote(null);
      return;
    }

    const parcelPayload: PricingParcelInput[] = parcels.map((parcel) => ({
      weightKg: parseNumber(parcel.weightKg),
      lengthCm: parseNumber(parcel.lengthCm),
      widthCm: parseNumber(parcel.widthCm),
      heightCm: parseNumber(parcel.heightCm),
    }));

    setIsSubmitting(true);
    setFieldErrors({});
    setParcelErrors({});
    setFormError(null);

    try {
      const nextQuote = await requestPricingQuote({
        originProvinceCode: values.originProvinceCode,
        originWardCode: values.originWardCode,
        destinationProvinceCode: values.destinationProvinceCode,
        destinationWardCode: values.destinationWardCode,
        parcels: parcelPayload,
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
            <h2 className="font-heading text-xl font-black">Thông tin báo giá</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Chọn nơi gửi, nơi nhận và khai báo từng kiện để nhận giá Tiêu chuẩn và Nhanh từ backend Pricing.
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

        <fieldset className="mt-4 grid gap-3">
          <legend className="sr-only">Các kiện hàng</legend>
          <div className="flex items-center justify-between gap-3 px-1">
            <div>
              <p className="text-sm font-black">Kiện hàng</p>
              <p className="text-xs text-muted-foreground">
                {parcels.length}/20 kiện · nhập số đo sau khi đóng gói.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || parcels.length >= 20}
              onClick={addParcel}
            >
              <PlusIcon />
              Thêm kiện
            </Button>
          </div>

          {parcels.map((parcel, index) => (
            <ParcelEditor
              key={parcel.id}
              parcel={parcel}
              index={index}
              errors={parcelErrors[parcel.id]}
              canRemove={parcels.length > 1}
              disabled={disabled}
              onChange={(field, value) => updateParcel(parcel.id, field, value)}
              onRemove={() => removeParcel(parcel.id)}
            />
          ))}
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
              <p className="text-sm font-black">Thu hộ & giá trị khai báo</p>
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
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Giới hạn COD, giá trị khai báo, khối lượng và kích thước được kiểm tra theo bảng giá đang áp dụng trên backend.
          </p>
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
          <QuoteResult
            quote={quote}
            routeLabel={currentRouteLabel()}
            onRequote={() => setQuote(null)}
          />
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
                Báo giá từ hệ thống thật
              </p>
              <h2 className="mt-2 max-w-md font-heading text-2xl font-black tracking-tight sm:text-3xl">
                So sánh giá theo đúng vùng phục vụ và bảng giá đang áp dụng.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-primary-foreground/70">
                Pavex gửi địa điểm và dữ liệu từng kiện tới Pricing Service. Pricing xác định vùng qua Network rồi trả hai phương án Tiêu chuẩn và Nhanh cùng chi tiết từng khoản phí.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {[
                  ["20 kiện", "Hỗ trợ tối đa"],
                  ["2 gói", "Tiêu chuẩn & Nhanh"],
                  ["Theo rate", "Giới hạn linh hoạt"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-white/[0.06] p-4"
                  >
                    <p className="font-heading text-lg font-black">{value}</p>
                    <p className="mt-1 text-xs text-primary-foreground/60">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <div className="flex items-center gap-2 text-sm font-black">
                  <InfoIcon className="size-4" />
                  Trọng lượng tính cước
                </div>
                <p className="mt-3 text-sm leading-6 text-primary-foreground/70">
                  Hệ thống tính trọng lượng thực và trọng lượng quy đổi cho từng kiện, áp dụng chính sách làm tròn của bảng giá hiện hành rồi cộng thành trọng lượng tính cước của cả lô hàng.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

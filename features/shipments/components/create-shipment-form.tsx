"use client";

import {
  AlertCircleIcon,
  BookUserIcon,
  BoxIcon,
  CheckCircle2Icon,
  Clock3Icon,
  LoaderCircleIcon,
  MapPinIcon,
  PackagePlusIcon,
  PlusIcon,
  ReceiptTextIcon,
  StarIcon,
  Trash2Icon,
  TruckIcon,
  ZapIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PricingAmountsSummary, PricingFeeBreakdown } from "@/features/pricing/components/pricing-fee-breakdown";
import { parseVndAmount, VndMoneyInput } from "@/features/pricing/components/vnd-money-input";
import { Label } from "@/components/ui/label";
import {
  AddressRequestError,
  getAddresses,
  getProvinces,
  getWards,
} from "@/features/addresses/api/addresses";
import {
  PricingRequestError,
  requestPricingQuote,
} from "@/features/pricing/api/pricing";
import {
  PickupAddressRequestError,
  getMerchantPickupAddresses,
} from "@/features/merchants/api/pickup-addresses";
import {
  ShipmentRequestError,
  submitShipment,
} from "@/features/shipments/api/shipments";
import type { Province, UserAddress, Ward } from "@/lib/addresses/contracts";
import type { MerchantPickupAddress } from "@/lib/merchants/contracts";
import type { PricingOption, PricingQuote } from "@/lib/pricing/contracts";
import {
  goodsCategories,
  type GoodsCategory,
  type ShipmentAddressInput,
  type ShippingFeePayer,
} from "@/lib/shipments/contracts";
import {
  isShipmentPhone,
  normalizeShipmentPhone,
  shipmentPhoneRequirement,
} from "@/lib/shipments/phone";
import {
  formatCurrency,
  goodsCategoryLabels,
} from "@/lib/shipments/presentation";
import { cn } from "@/lib/utils";

type AddressDraft = ShipmentAddressInput;
type ParcelDraft = {
  key: string;
  description: string;
  quantity: string;
  category: GoodsCategory;
  isFragile: boolean;
  weightKg: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
};

const emptyAddress: AddressDraft = {
  contactName: "",
  contactPhone: "",
  addressLine: "",
  provinceCode: "",
  wardCode: "",
};

function pickupEditHref(addressId: string) {
  return `/account/addresses?editPickup=${encodeURIComponent(addressId)}#merchant-pickup-addresses`;
}

function addressDraftFromPickup(address: MerchantPickupAddress): AddressDraft {
  return {
    contactName: address.contactName,
    contactPhone: normalizeShipmentPhone(address.contactPhone),
    addressLine: address.addressLine,
    provinceCode: address.provinceCode,
    wardCode: address.wardCode,
  };
}

function addressDraftFromSaved(address: UserAddress): AddressDraft {
  return {
    contactName: address.contactName,
    contactPhone: normalizeShipmentPhone(address.contactPhone),
    addressLine: address.addressLine,
    provinceCode: address.provinceCode,
    wardCode: address.wardCode,
  };
}

function newParcel(key: string = crypto.randomUUID()): ParcelDraft {
  return {
    key,
    description: "",
    quantity: "1",
    category: "OTHER",
    isFragile: false,
    weightKg: "",
    lengthCm: "",
    widthCm: "",
    heightCm: "",
  };
}

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50";

function SavedAddressPicker({
  title,
  addresses,
  provinces,
  isLoading,
  loadError,
  onSelect,
}: {
  title: string;
  addresses: UserAddress[];
  provinces: Province[];
  isLoading: boolean;
  loadError: string | null;
  onSelect: (address: UserAddress) => void;
}) {
  const [open, setOpen] = useState(false);
  const provinceNames = Object.fromEntries(
    provinces.map((province) => [province.code, province.fullName]),
  );
  const orderedAddresses = [...addresses].sort(
    (left, right) => Number(right.isDefault) - Number(left.isDefault),
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isLoading}
        onClick={() => setOpen(true)}
      >
        {isLoading ? (
          <LoaderCircleIcon className="animate-spin" />
        ) : (
          <BookUserIcon />
        )}
        Sổ địa chỉ
      </Button>

      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-black">
            Chọn địa chỉ cho {title.toLowerCase()}
          </DialogTitle>
          <DialogDescription>
            Chọn một địa chỉ đã lưu. Sau khi điền, bạn vẫn có thể sửa lại từng trường.
          </DialogDescription>
        </DialogHeader>

        {loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
          >
            {loadError}
          </div>
        ) : orderedAddresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-6 text-center">
            <BookUserIcon className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-bold">Sổ địa chỉ đang trống</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Thêm địa chỉ trước để lần tạo vận đơn sau chỉ cần chọn một lần.
            </p>
            <Link
              href="/account/addresses"
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
            >
              Mở sổ địa chỉ
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {orderedAddresses.map((address) => (
              <button
                key={address.id}
                type="button"
                className="rounded-2xl border bg-background p-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                onClick={() => {
                  onSelect(address);
                  setOpen(false);
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-black">{address.label}</p>
                    <p className="mt-1 text-sm font-semibold">
                      {address.contactName} · {address.contactPhone}
                    </p>
                  </div>
                  {address.isDefault ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[11px] font-black text-primary">
                      <StarIcon className="size-3" />
                      Mặc định
                    </span>
                  ) : null}
                </div>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {address.addressLine}
                  {provinceNames[address.provinceCode]
                    ? `, ${provinceNames[address.provinceCode]}`
                    : ""}
                </p>

                <p className="mt-3 text-xs font-bold text-primary">
                  Dùng địa chỉ này
                </p>
              </button>
            ))}
          </div>
        )}

        <div className="flex justify-end border-t pt-4">
          <Link
            href="/account/addresses"
            className="text-sm font-bold text-primary underline-offset-4 hover:underline"
          >
            Quản lý sổ địa chỉ
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PickupAddressFields({
  addresses,
  selectedId,
  provinces,
  isLoading,
  loadError,
  loadErrorCode,
  onSelect,
}: {
  addresses: MerchantPickupAddress[];
  selectedId: string | null;
  provinces: Province[];
  isLoading: boolean;
  loadError: string | null;
  loadErrorCode: string | null;
  onSelect: (address: MerchantPickupAddress) => void;
}) {
  const selected = addresses.find((address) => address.id === selectedId) ?? null;
  const provinceNames = Object.fromEntries(
    provinces.map((province) => [province.code, province.fullName]),
  );

  return (
    <fieldset className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
      <legend className="sr-only">Điểm lấy hàng của đối tác</legend>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <TruckIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-black">Người gửi · Điểm lấy hàng</h2>
            <p className="text-xs text-muted-foreground">Lấy từ địa chỉ vận hành của đối tác</p>
          </div>
        </div>
        <Link
          href="/account/addresses#merchant-pickup-addresses"
          className="text-sm font-bold text-primary underline-offset-4 hover:underline"
        >
          Quản lý điểm lấy hàng
        </Link>
      </div>

      {isLoading ? (
        <div className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed">
          <LoaderCircleIcon className="size-6 animate-spin text-primary" />
        </div>
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
            <div>
              <p>{loadError}</p>
              <Link
                href={loadErrorCode === "MERCHANT_REQUIRED" ? "/merchant/onboarding" : "/account/addresses#merchant-pickup-addresses"}
                className="mt-2 inline-block font-bold underline underline-offset-4"
              >
                {loadErrorCode === "MERCHANT_REQUIRED" ? "Xem trạng thái đối tác" : "Mở phần điểm lấy hàng"}
              </Link>
            </div>
          </div>
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-5 text-center">
          <MapPinIcon className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-black">Chưa có điểm lấy hàng</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Tạo ít nhất một điểm lấy hàng trước khi tính cước và tạo vận đơn.
          </p>
          <Button render={<Link href="/account/addresses#merchant-pickup-addresses" />} className="mt-4">
            Thiết lập điểm lấy hàng
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="merchant-pickup-address">Điểm lấy hàng</Label>
            <select
              id="merchant-pickup-address"
              className={selectClassName}
              value={selectedId ?? ""}
              onChange={(event) => {
                const next = addresses.find((address) => address.id === event.target.value);
                if (next) onSelect(next);
              }}
            >
              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.name}{address.isDefault ? " · Mặc định" : ""}
                  {isShipmentPhone(address.contactPhone) ? "" : " · Cần cập nhật SĐT"}
                </option>
              ))}
            </select>
          </div>

          {selected ? (
            <div className="rounded-2xl border bg-surface-subtle p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-black">{selected.name}</p>
                {selected.isDefault ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-[11px] font-black text-primary">
                    <StarIcon className="size-3" /> Mặc định
                  </span>
                ) : null}
              </div>
              <p className="mt-2 font-semibold">{selected.contactName} · {selected.contactPhone}</p>
              <p className="mt-1 leading-6 text-muted-foreground">
                {selected.addressLine}
                {provinceNames[selected.provinceCode] ? `, ${provinceNames[selected.provinceCode]}` : ""}
              </p>
              {!isShipmentPhone(selected.contactPhone) ? (
                <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-5">
                  <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p>
                    Số điện thoại của điểm lấy hàng này chưa dùng được để tạo vận đơn. Cần {shipmentPhoneRequirement}.{" "}
                    <Link href={pickupEditHref(selected.id)} className="font-bold underline underline-offset-4">
                      Cập nhật điểm lấy hàng
                    </Link>
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </fieldset>
  );
}

function AddressFields({
  title,
  tone,
  value,
  provinces,
  savedAddresses,
  isLoadingAddresses,
  addressBookError,
  onChange,
}: {
  title: string;
  tone: "primary" | "accent";
  value: AddressDraft;
  provinces: Province[];
  savedAddresses: UserAddress[];
  isLoadingAddresses: boolean;
  addressBookError: string | null;
  onChange: (value: AddressDraft) => void;
}) {
  const [wards, setWards] = useState<Ward[]>([]);
  const [loadedProvinceCode, setLoadedProvinceCode] = useState("");
  // Also covers a province set by picking a saved address, not only the select below.
  const isLoadingWards = Boolean(value.provinceCode) && loadedProvinceCode !== value.provinceCode;

  useEffect(() => {
    let cancelled = false;
    if (!value.provinceCode) {
      return;
    }

    void getWards(value.provinceCode)
      .then((items) => {
        if (!cancelled) setWards(items);
      })
      .catch(() => {
        if (!cancelled) setWards([]);
      })
      .finally(() => {
        if (!cancelled) setLoadedProvinceCode(value.provinceCode);
      });

    return () => { cancelled = true; };
  }, [value.provinceCode]);

  function update(patch: Partial<AddressDraft>) {
    onChange({ ...value, ...patch });
  }

  return (
    <fieldset className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cn(
            "flex size-10 items-center justify-center rounded-2xl",
            tone === "primary"
              ? "bg-primary/10 text-primary"
              : "bg-brand-accent/25 text-brand-accent-foreground",
          )}>
            <MapPinIcon className="size-5" />
          </span>
          <h2 className="font-heading text-lg font-black">{title}</h2>
        </div>

        <SavedAddressPicker
          title={title}
          addresses={savedAddresses}
          provinces={provinces}
          isLoading={isLoadingAddresses}
          loadError={addressBookError}
          onSelect={(address) => onChange(addressDraftFromSaved(address))}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Họ tên" id={`${title}-name`}>
          <Input
            id={`${title}-name`}
            value={value.contactName}
            maxLength={120}
            className="h-11"
            onChange={(event) => update({ contactName: event.target.value })}
          />
        </Field>
        <Field label="Số điện thoại" id={`${title}-phone`}>
          <Input
            id={`${title}-phone`}
            inputMode="tel"
            placeholder="09xxxxxxxx"
            value={value.contactPhone}
            maxLength={20}
            className="h-11"
            onChange={(event) => update({ contactPhone: event.target.value })}
          />
        </Field>
        <Field label="Tỉnh / Thành phố" id={`${title}-province`}>
          <select
            id={`${title}-province`}
            className={selectClassName}
            value={value.provinceCode}
            onChange={(event) => {
              update({
                provinceCode: event.target.value,
                wardCode: "",
              });
            }}
          >
            <option value="">Chọn tỉnh/thành</option>
            {provinces.map((province) => (
              <option key={province.code} value={province.code}>
                {province.fullName}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Phường / Xã" id={`${title}-ward`}>
          <select
            id={`${title}-ward`}
            className={selectClassName}
            value={value.wardCode}
            disabled={!value.provinceCode || isLoadingWards}
            onChange={(event) => update({ wardCode: event.target.value })}
          >
            <option value="">
              {isLoadingWards ? "Đang tải…" : "Chọn phường/xã"}
            </option>
            {isLoadingWards ? null : wards.map((ward) => (
              <option key={ward.code} value={ward.code}>{ward.fullName}</option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Số nhà, tên đường" id={`${title}-line`}>
            <Input
              id={`${title}-line`}
              value={value.addressLine}
              maxLength={500}
              className="h-11"
              onChange={(event) => update({ addressLine: event.target.value })}
            />
          </Field>
        </div>
      </div>
    </fieldset>
  );
}

function Field({
  label,
  id,
  hint,
  children,
}: {
  label: string;
  id: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function ParcelCard({
  parcel,
  index,
  canDelete,
  onChange,
  onDelete,
}: {
  parcel: ParcelDraft;
  index: number;
  canDelete: boolean;
  onChange: (parcel: ParcelDraft) => void;
  onDelete: () => void;
}) {
  function update(patch: Partial<ParcelDraft>) {
    onChange({ ...parcel, ...patch });
  }

  return (
    <article className="rounded-2xl border bg-background p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BoxIcon className="size-4.5" />
          </span>
          <h3 className="font-black">Kiện {index + 1}</h3>
        </div>
        {canDelete ? (
          <Button type="button" variant="ghost" size="icon" aria-label={`Xóa kiện ${index + 1}`} onClick={onDelete}>
            <Trash2Icon className="text-destructive" />
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <Field label="Mô tả hàng hóa" id={`parcel-${parcel.key}-description`}>
            <Input
              id={`parcel-${parcel.key}-description`}
              value={parcel.description}
              maxLength={500}
              className="h-11"
              placeholder="Ví dụ: Áo thun"
              onChange={(event) => update({ description: event.target.value })}
            />
          </Field>
        </div>
        <Field label="Loại hàng" id={`parcel-${parcel.key}-category`}>
          <select
            id={`parcel-${parcel.key}-category`}
            className={selectClassName}
            value={parcel.category}
            onChange={(event) => update({ category: event.target.value as GoodsCategory })}
          >
            {goodsCategories.map((category) => (
              <option key={category} value={category}>{goodsCategoryLabels[category]}</option>
            ))}
          </select>
        </Field>
        <Field label="Số sản phẩm trong kiện" id={`parcel-${parcel.key}-quantity`}>
          <Input
            id={`parcel-${parcel.key}-quantity`}
            type="number"
            min="1"
            step="1"
            value={parcel.quantity}
            className="h-11"
            onChange={(event) => update({ quantity: event.target.value })}
          />
        </Field>
        {(["weightKg", "lengthCm", "widthCm", "heightCm"] as const).map((field) => (
          <Field
            key={field}
            label={{
              weightKg: "Cân nặng (kg)",
              lengthCm: "Dài (cm)",
              widthCm: "Rộng (cm)",
              heightCm: "Cao (cm)",
            }[field]}
            id={`parcel-${parcel.key}-${field}`}
          >
            <Input
              id={`parcel-${parcel.key}-${field}`}
              type="number"
              min="0.01"
              step="0.01"
              placeholder={field === "weightKg" ? "Cân thực tế" : "Đo cạnh kiện"}
              value={parcel[field]}
              className="h-11"
              onChange={(event) => update({ [field]: event.target.value })}
            />
          </Field>
        ))}
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={parcel.isFragile}
          className="size-4 accent-primary"
          onChange={(event) => update({ isFragile: event.target.checked })}
        />
        Hàng dễ vỡ, cần lưu ý khi khai thác
      </label>
    </article>
  );
}

function QuoteOptionCard({
  option,
  selected,
  disabled,
  onSelect,
}: {
  option: PricingOption;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const express = option.serviceLevel === "Express";
  const Icon = express ? ZapIcon : TruckIcon;
  const serviceLabel = express ? "Nhanh" : "Tiêu chuẩn";
  return (
    <article className={cn(
      "rounded-2xl border bg-background p-5 transition-all",
      express && !selected && "border-primary/30 shadow-lg shadow-primary/[0.05]",
      selected && "border-primary ring-2 ring-primary/20",
      disabled && "opacity-60",
    )}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-black">Pavex {serviceLabel}</h3>
              {selected ? (
                <span className="rounded-full bg-primary/10 px-2 py-1 text-[11px] font-black text-primary">
                  Đã chọn
                </span>
              ) : null}
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Clock3Icon className="size-3.5" />
              Dự kiến {option.estimatedMinDays}–{option.estimatedMaxDays} ngày
            </p>
          </div>
        </div>
        <p className="font-heading text-xl font-black text-primary">
          {formatCurrency(option.total)}
        </p>
      </div>

      <div className="mt-5 border-t pt-4">
        <PricingFeeBreakdown option={option} />
      </div>

      <Button
        type="button"
        size="lg"
        variant={selected ? "default" : "outline"}
        className="mt-5 h-11 w-full"
        disabled={disabled}
        aria-pressed={selected}
        onClick={onSelect}
      >
        <CheckCircle2Icon />
        {selected ? "Đã chọn dịch vụ này" : `Chọn ${serviceLabel.toLowerCase()}`}
      </Button>
    </article>
  );
}

/** Who pays what once the shipment is created; mirrors the Shipment API's collection rules. */
function PaymentSplit({
  codAmount,
  shippingFee,
  payer,
}: {
  codAmount: number;
  shippingFee: number;
  payer: ShippingFeePayer;
}) {
  const recipientPaysFee = payer === "RECIPIENT";
  const amountToCollect = codAmount + (recipientPaysFee ? shippingFee : 0);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-2xl border bg-surface-subtle p-4">
        <p className="text-xs font-semibold text-muted-foreground">Người nhận trả khi nhận hàng</p>
        <p className="mt-1 font-heading text-lg font-black tabular-nums">{formatCurrency(amountToCollect)}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {amountToCollect === 0
            ? "Bưu tá không thu tiền của người nhận."
            : [
                codAmount > 0 ? `Tiền thu hộ ${formatCurrency(codAmount)}` : null,
                recipientPaysFee ? `cước ${formatCurrency(shippingFee)}` : null,
              ].filter(Boolean).join(" + ") + ". Thu một lần khi giao kiện đầu tiên."}
        </p>
      </div>
      <div className="rounded-2xl border bg-surface-subtle p-4">
        <p className="text-xs font-semibold text-muted-foreground">Merchant trả cước</p>
        <p className="mt-1 font-heading text-lg font-black tabular-nums">
          {formatCurrency(recipientPaysFee ? 0 : shippingFee)}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {recipientPaysFee
            ? `Nếu giao không thành công và phải hoàn hàng, cước ${formatCurrency(shippingFee)} chuyển sang merchant.`
            : "Được cấn trừ vào tiền thu hộ ở kỳ đối soát."}
        </p>
      </div>
    </div>
  );
}

function formatQuoteCountdown(expiresAt: string, now: number) {
  const expiresAtMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresAtMs)) return "Không xác định";

  const remainingSeconds = Math.max(0, Math.ceil((expiresAtMs - now) / 1000));
  if (remainingSeconds <= 0) return "Đã hết hạn";

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function validAddress(address: AddressDraft) {
  return address.contactName.trim() && isShipmentPhone(address.contactPhone) &&
    address.addressLine.trim() && address.provinceCode && address.wardCode;
}

type FormIssue = { message: string; code: string };

/** A form error plus the link that lets the merchant fix it. */
type FormError = FormIssue & {
  /** Where the merchant triggered it: next to "Tính cước" or next to "Tạo vận đơn". */
  placement: "quote" | "create";
  trackingCode?: string;
};

const errorLinkClassName = "mt-2 inline-block font-bold underline underline-offset-4";

function FormErrorNotice({ error, pickupId }: { error: FormError; pickupId: string | null }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
      <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p>{error.message}</p>
        {error.code === "MERCHANT_REQUIRED" || error.code === "MERCHANT_NOT_ACTIVE" ? (
          <Link href="/merchant/onboarding" className={errorLinkClassName}>Xem trạng thái đăng ký đối tác</Link>
        ) : null}
        {(error.code === "PICKUP_ADDRESS_INVALID" || error.code === "ORIGIN_NOT_COVERED") && pickupId ? (
          <Link href={pickupEditHref(pickupId)} className={errorLinkClassName}>Cập nhật điểm lấy hàng</Link>
        ) : null}
        {error.code === "PICKUP_ADDRESS_REQUIRED" ? (
          <Link href="/account/addresses#merchant-pickup-addresses" className={errorLinkClassName}>Thiết lập điểm lấy hàng</Link>
        ) : null}
        {error.code === "MERCHANT_REFERENCE_DUPLICATE" && error.trackingCode ? (
          <Link href={`/shipments/${error.trackingCode}`} className={errorLinkClassName}>Xem vận đơn {error.trackingCode}</Link>
        ) : null}
        {error.code === "UNAUTHENTICATED" ? (
          <Link href="/login" className={errorLinkClassName}>Đăng nhập để tiếp tục</Link>
        ) : null}
      </div>
    </div>
  );
}

function parsePositive(value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function CreateShipmentForm() {
  const router = useRouter();
  const keys = useRef(new Map<string, string>());
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [pickupAddresses, setPickupAddresses] = useState<MerchantPickupAddress[]>([]);
  const [selectedPickupId, setSelectedPickupId] = useState<string | null>(null);
  const [isLoadingPickupAddresses, setIsLoadingPickupAddresses] = useState(true);
  const [pickupAddressError, setPickupAddressError] = useState<string | null>(null);
  const [pickupAddressErrorCode, setPickupAddressErrorCode] = useState<string | null>(null);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [addressBookError, setAddressBookError] = useState<string | null>(null);
  const [sender, setSender] = useState<AddressDraft>(emptyAddress);
  const [recipient, setRecipient] = useState<AddressDraft>(emptyAddress);
  const [parcels, setParcels] = useState<ParcelDraft[]>([newParcel("initial-parcel")]);
  const [codAmount, setCodAmount] = useState("0");
  const [declaredValue, setDeclaredValue] = useState("0");
  const [shippingFeePayer, setShippingFeePayer] = useState<ShippingFeePayer>("SENDER");
  const [merchantReference, setMerchantReference] = useState("");
  const [note, setNote] = useState("");
  const [quote, setQuote] = useState<PricingQuote | null>(null);
  const [quotedFingerprint, setQuotedFingerprint] = useState<string | null>(null);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [isQuoting, setIsQuoting] = useState(false);
  const [creatingQuoteId, setCreatingQuoteId] = useState<string | null>(null);
  const [error, setError] = useState<FormError | null>(null);

  useEffect(() => {
    void getProvinces()
      .then(setProvinces)
      .catch((reason) => setError({
        message: reason instanceof AddressRequestError
          ? reason.message
          : "Không thể tải dữ liệu tỉnh/thành.",
        code: "PROVINCES_FAILED",
        placement: "quote",
      }));
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getAddresses()
      .then((addresses) => {
        if (cancelled) return;

        setSavedAddresses(addresses);
        setAddressBookError(null);
      })
      .catch((reason) => {
        if (cancelled) return;

        setAddressBookError(
          reason instanceof AddressRequestError
            ? reason.message
            : "Không thể tải sổ địa chỉ.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingAddresses(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getMerchantPickupAddresses()
      .then((addresses) => {
        if (cancelled) return;
        const pickup = addresses.find((address) => address.isDefault) ?? addresses[0] ?? null;
        setPickupAddresses(addresses);
        setPickupAddressError(null);
        setPickupAddressErrorCode(null);
        setSelectedPickupId(pickup?.id ?? null);
        setSender(pickup ? addressDraftFromPickup(pickup) : emptyAddress);
      })
      .catch((reason) => {
        if (cancelled) return;
        setPickupAddresses([]);
        setSelectedPickupId(null);
        setSender(emptyAddress);
        setPickupAddressError(
          reason instanceof PickupAddressRequestError
            ? reason.message
            : "Không thể tải điểm lấy hàng của đối tác.",
        );
        setPickupAddressErrorCode(
          reason instanceof PickupAddressRequestError ? reason.code : "PICKUP_ADDRESS_FAILED",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPickupAddresses(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!quote) return;

    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [quote]);

  function pricingSnapshot() {
    return JSON.stringify({
      originProvinceCode: sender.provinceCode.trim(),
      originWardCode: sender.wardCode.trim(),
      destinationProvinceCode: recipient.provinceCode.trim(),
      destinationWardCode: recipient.wardCode.trim(),
      codAmount: parseVndAmount(codAmount),
      declaredValue: parseVndAmount(declaredValue),
      parcels: parcels.map(({ weightKg, lengthCm, widthCm, heightCm }) => ({
        weightKg: Number(weightKg),
        lengthCm: Number(lengthCm),
        widthCm: Number(widthCm),
        heightCm: Number(heightCm),
      })),
    });
  }

  function validate(): FormIssue | null {
    const invalid = (message: string): FormIssue => ({ message, code: "INVALID_FORM" });

    if (isLoadingPickupAddresses) {
      return invalid("Đang tải điểm lấy hàng. Vui lòng chờ một chút.");
    }
    const pickup = pickupAddresses.find((address) => address.id === selectedPickupId);
    if (!pickup) {
      return {
        message: "Bạn cần thiết lập một điểm lấy hàng trước khi tạo vận đơn.",
        code: "PICKUP_ADDRESS_REQUIRED",
      };
    }
    if (!validAddress(sender)) {
      return {
        message: isShipmentPhone(sender.contactPhone)
          ? `Điểm lấy hàng “${pickup.name}” đang thiếu thông tin. Vui lòng cập nhật điểm lấy hàng.`
          : `Số điện thoại của điểm lấy hàng “${pickup.name}” chưa dùng được để tạo vận đơn. Vui lòng cập nhật thành ${shipmentPhoneRequirement}.`,
        code: "PICKUP_ADDRESS_INVALID",
      };
    }
    if (!validAddress(recipient)) {
      return invalid(`Vui lòng nhập đầy đủ thông tin người nhận và ${shipmentPhoneRequirement}.`);
    }
    if (!parcels.length || parcels.length > 20) return invalid("Mỗi vận đơn cần từ 1 đến 20 kiện.");
    for (const parcel of parcels) {
      if (!parcel.description.trim() || !Number.isInteger(Number(parcel.quantity)) || Number(parcel.quantity) < 1) {
        return invalid("Vui lòng nhập mô tả và số lượng hợp lệ cho từng kiện.");
      }
      if (
        !parsePositive(parcel.weightKg) ||
        !parsePositive(parcel.lengthCm) ||
        !parsePositive(parcel.widthCm) ||
        !parsePositive(parcel.heightCm)
      ) return invalid("Cân nặng và kích thước của từng kiện phải lớn hơn 0.");
    }
    const cod = parseVndAmount(codAmount);
    const declared = parseVndAmount(declaredValue);
    if (!Number.isFinite(cod) || cod < 0 || !Number.isFinite(declared) || declared < 0) {
      return invalid("Tiền thu hộ và giá trị khai báo phải là số nguyên không âm.");
    }
    return null;
  }

  async function handleQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issue = validate();
    if (issue) {
      setError({ ...issue, placement: "quote" });
      return;
    }

    // Keep the merchant's service choice across a re-quote.
    const previousLevel = quote?.options.find((option) => option.quoteId === selectedQuoteId)?.serviceLevel;
    setIsQuoting(true);
    setError(null);
    try {
      const metrics = parcels.map((parcel) => ({
        weightKg: Number(parcel.weightKg),
        lengthCm: Number(parcel.lengthCm),
        widthCm: Number(parcel.widthCm),
        heightCm: Number(parcel.heightCm),
      }));
      const result = await requestPricingQuote({
        originProvinceCode: sender.provinceCode,
        originWardCode: sender.wardCode,
        destinationProvinceCode: recipient.provinceCode,
        destinationWardCode: recipient.wardCode,
        parcels: metrics,
        codAmount: parseVndAmount(codAmount),
        declaredValue: parseVndAmount(declaredValue),
      });
      setQuote(result);
      setQuotedFingerprint(pricingSnapshot());
      setSelectedQuoteId(
        result.options.find((option) => option.serviceLevel === previousLevel)?.quoteId ?? null,
      );
      keys.current.clear();
    } catch (reason) {
      setQuote(null);
      setQuotedFingerprint(null);
      setSelectedQuoteId(null);
      setError({
        message: reason instanceof PricingRequestError ? reason.message : "Không thể tính cước.",
        code: reason instanceof PricingRequestError ? reason.code : "QUOTE_FAILED",
        placement: "quote",
      });
    } finally {
      setIsQuoting(false);
    }
  }

  const currentFingerprint = pricingSnapshot();
  const quoteMatchesForm = quote !== null && quotedFingerprint === currentFingerprint;
  const quoteExpiresAtMs = quote ? Date.parse(quote.expiresAt) : Number.NaN;
  const quoteExpired = quote !== null && (
    !Number.isFinite(quoteExpiresAtMs) || quoteExpiresAtMs <= now
  );
  const quoteUsable = quote !== null && quoteMatchesForm && !quoteExpired;
  const selectedOption = quoteUsable && selectedQuoteId
    ? quote.options.find((option) => option.quoteId === selectedQuoteId) ?? null
    : null;

  const createErrorVisible = error?.placement === "create" && quoteUsable;

  async function handleCreate() {
    const issue = validate();
    // validate() guarantees a selected pickup address; the check narrows the type.
    if (issue || !selectedPickupId) {
      setError({
        message: issue?.message ?? "Bạn cần chọn điểm lấy hàng.",
        code: issue?.code ?? "PICKUP_ADDRESS_REQUIRED",
        placement: "create",
      });
      return;
    }
    if (!quoteUsable || !selectedOption) {
      setError({
        message: "Mức giá không còn phù hợp với thông tin hiện tại. Vui lòng tính cước lại và chọn dịch vụ.",
        code: "QUOTE_REFRESH_REQUIRED",
        placement: "create",
      });
      return;
    }
    setCreatingQuoteId(selectedOption.quoteId);
    setError(null);
    let key = keys.current.get(selectedOption.quoteId);
    if (!key) {
      key = crypto.randomUUID();
      keys.current.set(selectedOption.quoteId, key);
    }

    try {
      const shipment = await submitShipment({
        quoteId: selectedOption.quoteId,
        merchantReference: merchantReference.trim() || null,
        // The backend builds the sender from this pickup address; the sender draft only drives the quote.
        pickupAddressId: selectedPickupId,
        recipient: { ...recipient, contactName: recipient.contactName.trim(), contactPhone: normalizeShipmentPhone(recipient.contactPhone), addressLine: recipient.addressLine.trim() },
        shippingFeePayer,
        parcels: parcels.map((parcel) => ({
          description: parcel.description.trim(),
          quantity: Number(parcel.quantity),
          category: parcel.category,
          isFragile: parcel.isFragile,
        })),
        note: note.trim() || null,
      }, key);
      router.push(`/shipments/${shipment.trackingCode}`);
      router.refresh();
    } catch (reason) {
      if (reason instanceof ShipmentRequestError) {
        setError({ message: reason.message, code: reason.code, placement: "create", trackingCode: reason.trackingCode });
        if (
          reason.code === "QUOTE_EXPIRED" ||
          reason.code === "QUOTE_REFRESH_REQUIRED" ||
          reason.code === "SHIPMENT_CONFLICT"
        ) {
          setQuote(null);
          setQuotedFingerprint(null);
          setSelectedQuoteId(null);
        }
      } else {
        setError({ message: "Không thể tạo vận đơn. Vui lòng thử lại.", code: "CREATE_FAILED", placement: "create" });
      }
    } finally {
      setCreatingQuoteId(null);
    }
  }

  return (
    <form onSubmit={handleQuote} className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <PickupAddressFields
          addresses={pickupAddresses}
          selectedId={selectedPickupId}
          provinces={provinces}
          isLoading={isLoadingPickupAddresses}
          loadError={pickupAddressError}
          loadErrorCode={pickupAddressErrorCode}
          onSelect={(address) => {
            setSelectedPickupId(address.id);
            setSender(addressDraftFromPickup(address));
            setError(null);
          }}
        />
        <AddressFields
          title="Người nhận"
          tone="accent"
          value={recipient}
          provinces={provinces}
          savedAddresses={savedAddresses}
          isLoadingAddresses={isLoadingAddresses}
          addressBookError={addressBookError}
          onChange={setRecipient}
        />
      </div>

      <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PackagePlusIcon className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-black">Kiện hàng</h2>
              <p className="text-xs text-muted-foreground">Tối đa 20 kiện trong một vận đơn</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={parcels.length >= 20}
            onClick={() => setParcels((current) => [...current, newParcel()])}
          >
            <PlusIcon /> Thêm kiện
          </Button>
        </div>
        <div className="mt-5 grid gap-4">
          {parcels.map((parcel, index) => (
            <ParcelCard
              key={parcel.key}
              parcel={parcel}
              index={index}
              canDelete={parcels.length > 1}
              onChange={(next) => setParcels((current) => current.map((item) => item.key === parcel.key ? next : item))}
              onDelete={() => setParcels((current) => current.filter((item) => item.key !== parcel.key))}
            />
          ))}
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ReceiptTextIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-black">Thu hộ, cước & ghi chú</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Tiền thu hộ là khoản thu từ người nhận; phí dịch vụ thu hộ sẽ được tính riêng trong chi tiết cước.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Số tiền cần thu hộ" id="cod-amount">
            <VndMoneyInput
              id="cod-amount"
              value={codAmount}
              className="h-11"
              onValueChange={setCodAmount}
            />
          </Field>
          <Field
            label="Giá trị khai báo"
            id="declared-value"
            hint={parseVndAmount(codAmount) > parseVndAmount(declaredValue) ? (
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                Đang thấp hơn tiền thu hộ. Giá trị khai báo là căn cứ xem xét bồi thường khi có sự cố, hãy khai đúng giá trị hàng.
              </span>
            ) : null}
          >
            <VndMoneyInput
              id="declared-value"
              value={declaredValue}
              className="h-11"
              onValueChange={setDeclaredValue}
            />
          </Field>
          <Field label="Người trả cước" id="fee-payer">
            <select id="fee-payer" className={selectClassName} value={shippingFeePayer} onChange={(event) => setShippingFeePayer(event.target.value as ShippingFeePayer)}>
              <option value="SENDER">Người gửi</option>
              <option value="RECIPIENT">Người nhận</option>
            </select>
          </Field>
          <Field
            label="Mã đơn của shop"
            id="merchant-reference"
            hint="Mỗi mã chỉ dùng cho một vận đơn đang hoạt động, giúp tránh tạo trùng đơn."
          >
            <Input id="merchant-reference" value={merchantReference} maxLength={100} className="h-11" placeholder="Không bắt buộc" onChange={(event) => setMerchantReference(event.target.value)} />
          </Field>
          <div className="sm:col-span-2 lg:col-span-4">
            <Field label="Ghi chú giao hàng" id="shipment-note">
              <textarea id="shipment-note" value={note} maxLength={1000} rows={3} className="w-full rounded-xl border bg-background px-3.5 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40" onChange={(event) => setNote(event.target.value)} />
            </Field>
          </div>
        </div>
      </section>

      {error && !createErrorVisible ? <FormErrorNotice error={error} pickupId={selectedPickupId} /> : null}

      <div className="flex justify-end">
        <Button type="submit" size="lg" className="h-12 px-7" disabled={isQuoting || creatingQuoteId !== null || isLoadingPickupAddresses || pickupAddresses.length === 0}>
          {isQuoting ? <LoaderCircleIcon className="animate-spin" /> : <ReceiptTextIcon />}
          {quote && (!quoteMatchesForm || quoteExpired)
            ? "Tính lại cước"
            : `Tính cước cho ${parcels.length} kiện`}
        </Button>
      </div>

      {quote ? (
        <section className="rounded-3xl border bg-surface-subtle p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black tracking-[0.14em] text-primary uppercase">
                Chọn dịch vụ vận chuyển
              </p>
              <h2 className="mt-2 font-heading text-2xl font-black">
                Kết quả tính cước cho {quote.parcelCount} kiện
              </h2>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p>Mức giá được giữ tạm thời</p>
              <p className={cn(
                "mt-1 font-bold",
                quoteExpired ? "text-destructive" : "text-foreground",
              )}>
                {quoteMatchesForm
                  ? quoteExpired
                    ? "Mức giá đã hết hiệu lực"
                    : `Hiệu lực còn ${formatQuoteCountdown(quote.expiresAt, now)}`
                  : "Thông tin đã thay đổi"}
              </p>
            </div>
          </div>

          {!quoteMatchesForm ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
              <div>
                <p className="font-black">Mức giá này không còn khớp với đơn hàng.</p>
                <p className="mt-1 text-muted-foreground">
                  Bạn đã đổi địa điểm, cân nặng, kích thước, tiền thu hộ hoặc giá trị khai báo. Hãy tính lại cước trước khi chọn dịch vụ.
                </p>
              </div>
              <Button type="submit" variant="outline" disabled={isQuoting}>
                {isQuoting ? <LoaderCircleIcon className="animate-spin" /> : <ReceiptTextIcon />}
                Tính lại cước
              </Button>
            </div>
          ) : quoteExpired ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm">
              <div>
                <p className="font-black text-destructive">Mức giá đã hết hiệu lực.</p>
                <p className="mt-1 text-muted-foreground">
                  Giá và khả năng phục vụ có thể đã thay đổi. Hãy tính lại cước trước khi tiếp tục.
                </p>
              </div>
              <Button type="submit" variant="outline" disabled={isQuoting}>
                {isQuoting ? <LoaderCircleIcon className="animate-spin" /> : <ReceiptTextIcon />}
                Tính lại cước
              </Button>
            </div>
          ) : null}

          <div className="mt-5">
            <PricingAmountsSummary
              codAmount={parseVndAmount(codAmount)}
              declaredValue={parseVndAmount(declaredValue)}
            />
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {quote.options.map((option) => (
              <QuoteOptionCard
                key={option.quoteId}
                option={option}
                selected={selectedOption?.quoteId === option.quoteId}
                disabled={!quoteUsable || creatingQuoteId !== null}
                onSelect={() => {
                  setSelectedQuoteId(option.quoteId);
                  setError(null);
                }}
              />
            ))}
          </div>

          {quoteUsable ? (
            <div className="mt-5 rounded-2xl border bg-background p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-black tracking-[0.12em] text-primary uppercase">
                    Dịch vụ đã chọn
                  </p>
                  {selectedOption ? (
                    <>
                      <p className="mt-2 font-heading text-xl font-black">
                        Pavex {selectedOption.serviceLevel === "Express" ? "Nhanh" : "Tiêu chuẩn"} · {formatCurrency(selectedOption.total)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Dự kiến {selectedOption.estimatedMinDays}–{selectedOption.estimatedMaxDays} ngày · mức giá còn hiệu lực {formatQuoteCountdown(quote.expiresAt, now)}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm font-semibold text-muted-foreground">
                      Chọn Tiêu chuẩn hoặc Nhanh ở phía trên để giữ mức giá cho bước xác nhận.
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  size="lg"
                  className="h-12 min-w-48"
                  disabled={!selectedOption || creatingQuoteId !== null}
                  onClick={() => void handleCreate()}
                >
                  {creatingQuoteId ? (
                    <LoaderCircleIcon className="animate-spin" />
                  ) : (
                    <CheckCircle2Icon />
                  )}
                  Tạo vận đơn
                </Button>
              </div>

              {createErrorVisible ? (
                <div className="mt-4">
                  <FormErrorNotice error={error} pickupId={selectedPickupId} />
                </div>
              ) : null}

              {selectedOption ? (
                <div className="mt-4 grid gap-4 border-t pt-4">
                  <PaymentSplit
                    codAmount={parseVndAmount(codAmount)}
                    shippingFee={selectedOption.total}
                    payer={shippingFeePayer}
                  />
                  <PricingAmountsSummary
                    codAmount={parseVndAmount(codAmount)}
                    declaredValue={parseVndAmount(declaredValue)}
                    option={selectedOption}
                  />
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
    </form>
  );
}

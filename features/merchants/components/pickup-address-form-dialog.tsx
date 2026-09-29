"use client";

import {
  AlertCircleIcon,
  CheckIcon,
  LoaderCircleIcon,
  WarehouseIcon,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AddressRequestError,
  getWards,
} from "@/features/addresses/api/addresses";
import {
  PickupAddressRequestError,
  createMerchantPickupAddress,
  updateMerchantPickupAddress,
} from "@/features/merchants/api/pickup-addresses";
import type { Province, Ward } from "@/lib/addresses/contracts";
import type {
  MerchantPickupAddress,
  MerchantPickupAddressInput,
} from "@/lib/merchants/contracts";
import {
  isShipmentPhone,
  normalizeShipmentPhone,
  shipmentPhoneRequirement,
} from "@/lib/shipments/phone";

type Props = {
  open: boolean;
  address: MerchantPickupAddress | null;
  provinces: Province[];
  onOpenChange: (open: boolean) => void;
  onSaved: (address: MerchantPickupAddress) => void;
};

type FieldErrors = Partial<Record<keyof MerchantPickupAddressInput, string>>;

const emptyValues: MerchantPickupAddressInput = {
  name: "",
  contactName: "",
  contactPhone: "",
  addressLine: "",
  provinceCode: "",
  wardCode: "",
  isDefault: false,
};

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

function valuesFrom(address: MerchantPickupAddress | null) {
  return address
    ? {
        name: address.name,
        contactName: address.contactName,
        contactPhone: address.contactPhone,
        addressLine: address.addressLine,
        provinceCode: address.provinceCode,
        wardCode: address.wardCode,
        isDefault: address.isDefault,
      }
    : emptyValues;
}

// Pickup points saved before the shared phone rule may hold numbers the Shipment API
// rejects; flag them as soon as the dialog opens so the merchant knows what to fix.
function initialErrors(address: MerchantPickupAddress | null): FieldErrors {
  return address && !isShipmentPhone(address.contactPhone)
    ? {
        contactPhone: `Số này chưa dùng được để tạo vận đơn. Nhập ${shipmentPhoneRequirement}.`,
      }
    : {};
}

function validate(values: MerchantPickupAddressInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name || values.name.length > 100) {
    errors.name = "Nhập tên điểm lấy hàng, tối đa 100 ký tự.";
  }
  if (!values.contactName || values.contactName.length > 200) {
    errors.contactName = "Nhập người liên hệ, tối đa 200 ký tự.";
  }
  if (!isShipmentPhone(values.contactPhone)) {
    errors.contactPhone = `Nhập ${shipmentPhoneRequirement}.`;
  }
  if (!values.addressLine || values.addressLine.length > 500) {
    errors.addressLine = "Nhập địa chỉ chi tiết, tối đa 500 ký tự.";
  }
  if (!values.provinceCode) errors.provinceCode = "Chọn tỉnh hoặc thành phố.";
  if (!values.wardCode) errors.wardCode = "Chọn phường hoặc xã.";

  return errors;
}

export function PickupAddressFormDialog({
  open,
  address,
  provinces,
  onOpenChange,
  onSaved,
}: Props) {
  const [values, setValues] = useState<MerchantPickupAddressInput>(() => valuesFrom(address));
  const [wards, setWards] = useState<Ward[]>([]);
  const [loadedProvinceCode, setLoadedProvinceCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>(() => initialErrors(address));
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !values.provinceCode) return;

    let cancelled = false;
    void getWards(values.provinceCode)
      .then((items) => {
        if (!cancelled) {
          setWards(items);
          setLoadedProvinceCode(values.provinceCode);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setWards([]);
          setLoadedProvinceCode(values.provinceCode);
          setFormError(
            error instanceof AddressRequestError
              ? error.message
              : "Không thể tải danh sách phường/xã.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, values.provinceCode]);

  const isLoadingWards = Boolean(
    values.provinceCode && loadedProvinceCode !== values.provinceCode,
  );

  function update<Key extends keyof MerchantPickupAddressInput>(
    field: Key,
    value: MerchantPickupAddressInput[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const normalized: MerchantPickupAddressInput = {
      ...values,
      name: values.name.trim(),
      contactName: values.contactName.trim(),
      contactPhone: normalizeShipmentPhone(values.contactPhone),
      addressLine: values.addressLine.trim(),
    };
    const errors = validate(normalized);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const saved = address
        ? await updateMerchantPickupAddress(address.id, normalized)
        : await createMerchantPickupAddress(normalized);
      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      setFormError(
        error instanceof PickupAddressRequestError
          ? error.message
          : "Không thể lưu điểm lấy hàng. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 sm:max-w-xl">
        <form noValidate onSubmit={handleSubmit}>
          <DialogHeader className="border-b px-5 py-5 sm:px-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <WarehouseIcon className="size-5" />
              </span>
              <div>
                <DialogTitle className="text-lg font-black">
                  {address ? "Chỉnh sửa điểm lấy hàng" : "Thêm điểm lấy hàng"}
                </DialogTitle>
                <DialogDescription className="mt-1 leading-6">
                  Điểm lấy hàng được dùng làm địa chỉ người gửi khi tạo vận đơn.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="grid gap-4 px-5 py-5 sm:px-6">
            {formError ? (
              <div role="alert" className="flex gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
                <p>{formError}</p>
              </div>
            ) : null}

            <div className="grid gap-2">
              <Label htmlFor="pickup-name">Tên điểm lấy hàng</Label>
              <Input
                id="pickup-name"
                value={values.name}
                maxLength={100}
                disabled={isSubmitting}
                placeholder="Kho chính, Cửa hàng Quận 1…"
                onChange={(event) => update("name", event.target.value)}
              />
              {fieldErrors.name ? <p className="text-xs text-destructive">{fieldErrors.name}</p> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="pickup-contact-name">Người liên hệ</Label>
                <Input
                  id="pickup-contact-name"
                  value={values.contactName}
                  maxLength={200}
                  disabled={isSubmitting}
                  onChange={(event) => update("contactName", event.target.value)}
                />
                {fieldErrors.contactName ? <p className="text-xs text-destructive">{fieldErrors.contactName}</p> : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pickup-contact-phone">Số điện thoại</Label>
                <Input
                  id="pickup-contact-phone"
                  type="tel"
                  inputMode="tel"
                  value={values.contactPhone}
                  maxLength={30}
                  placeholder="0912345678"
                  disabled={isSubmitting}
                  aria-invalid={fieldErrors.contactPhone ? true : undefined}
                  aria-describedby="pickup-contact-phone-hint"
                  onChange={(event) => update("contactPhone", event.target.value)}
                />
                {fieldErrors.contactPhone ? (
                  <p id="pickup-contact-phone-hint" className="text-xs text-destructive">{fieldErrors.contactPhone}</p>
                ) : (
                  <p id="pickup-contact-phone-hint" className="text-xs text-muted-foreground">
                    Dùng làm số người gửi trên vận đơn và để bưu tá liên hệ khi lấy hàng.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="pickup-province">Tỉnh / Thành phố</Label>
                <select
                  id="pickup-province"
                  value={values.provinceCode}
                  disabled={isSubmitting}
                  className={selectClassName}
                  onChange={(event) => {
                    setWards([]);
                    setLoadedProvinceCode("");
                    setValues((current) => ({
                      ...current,
                      provinceCode: event.target.value,
                      wardCode: "",
                    }));
                    setFieldErrors((current) => ({
                      ...current,
                      provinceCode: undefined,
                      wardCode: undefined,
                    }));
                  }}
                >
                  <option value="">Chọn tỉnh/thành</option>
                  {provinces.map((province) => (
                    <option key={province.code} value={province.code}>{province.fullName}</option>
                  ))}
                </select>
                {fieldErrors.provinceCode ? <p className="text-xs text-destructive">{fieldErrors.provinceCode}</p> : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pickup-ward">Phường / Xã</Label>
                <select
                  id="pickup-ward"
                  value={values.wardCode}
                  disabled={isSubmitting || !values.provinceCode || isLoadingWards}
                  className={selectClassName}
                  onChange={(event) => update("wardCode", event.target.value)}
                >
                  <option value="">{isLoadingWards ? "Đang tải…" : "Chọn phường/xã"}</option>
                  {wards.map((ward) => (
                    <option key={ward.code} value={ward.code}>{ward.fullName}</option>
                  ))}
                </select>
                {fieldErrors.wardCode ? <p className="text-xs text-destructive">{fieldErrors.wardCode}</p> : null}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pickup-address-line">Địa chỉ chi tiết</Label>
              <textarea
                id="pickup-address-line"
                value={values.addressLine}
                maxLength={500}
                rows={3}
                disabled={isSubmitting}
                className="min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
                onChange={(event) => update("addressLine", event.target.value)}
              />
              {fieldErrors.addressLine ? <p className="text-xs text-destructive">{fieldErrors.addressLine}</p> : null}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm">
              <input
                type="checkbox"
                checked={values.isDefault}
                disabled={isSubmitting || address?.isDefault === true}
                className="mt-0.5 size-4 accent-primary"
                onChange={(event) => update("isDefault", event.target.checked)}
              />
              <span>
                <span className="block font-bold">Đặt làm điểm lấy hàng mặc định</span>
                <span className="mt-1 block text-muted-foreground">
                  Điểm mặc định được chọn tự động khi tạo vận đơn. Điểm đầu tiên sẽ tự động là mặc định.
                </span>
              </span>
            </label>
          </div>

          <DialogFooter className="border-t px-5 py-4 sm:px-6">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <LoaderCircleIcon className="animate-spin" /> : <CheckIcon />}
              {address ? "Lưu thay đổi" : "Thêm điểm lấy hàng"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

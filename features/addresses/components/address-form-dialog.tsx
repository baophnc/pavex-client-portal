"use client";

import {
  AlertCircleIcon,
  CheckIcon,
  LoaderCircleIcon,
  MapPinHouseIcon,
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
  createAddress,
  getWards,
  updateAddress,
} from "@/features/addresses/api/addresses";
import type {
  AddressInput,
  Province,
  UserAddress,
  Ward,
} from "@/lib/addresses/contracts";

type AddressFormDialogProps = {
  open: boolean;
  address: UserAddress | null;
  provinces: Province[];
  onOpenChange: (open: boolean) => void;
  onSaved: (address: UserAddress) => void;
};

type FormValues = AddressInput & { isDefault: boolean };
type FieldErrors = Partial<Record<keyof AddressInput, string>>;

const emptyValues: FormValues = {
  label: "",
  contactName: "",
  contactPhone: "",
  addressLine: "",
  provinceCode: "",
  wardCode: "",
  isDefault: false,
};

const selectClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

function valuesFromAddress(address: UserAddress | null): FormValues {
  return address
    ? {
        label: address.label,
        contactName: address.contactName,
        contactPhone: address.contactPhone,
        addressLine: address.addressLine,
        provinceCode: address.provinceCode,
        wardCode: address.wardCode,
        isDefault: address.isDefault,
      }
    : emptyValues;
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.label || values.label.length > 100) {
    errors.label = "Nhập tên gợi nhớ, tối đa 100 ký tự.";
  }

  if (!values.contactName || values.contactName.length > 200) {
    errors.contactName = "Nhập tên người nhận, tối đa 200 ký tự.";
  }

  if (!/^[0-9+().\s-]{8,30}$/.test(values.contactPhone)) {
    errors.contactPhone = "Nhập số điện thoại hợp lệ từ 8–30 ký tự.";
  }

  if (!values.addressLine || values.addressLine.length > 500) {
    errors.addressLine = "Nhập số nhà và tên đường, tối đa 500 ký tự.";
  }

  if (!values.provinceCode) {
    errors.provinceCode = "Chọn tỉnh hoặc thành phố.";
  }

  if (!values.wardCode) {
    errors.wardCode = "Chọn phường hoặc xã.";
  }

  return errors;
}

export function AddressFormDialog({
  open,
  address,
  provinces,
  onOpenChange,
  onSaved,
}: AddressFormDialogProps) {
  const [values, setValues] = useState<FormValues>(() =>
    valuesFromAddress(address),
  );
  const [wards, setWards] = useState<Ward[]>([]);
  const [loadedProvinceCode, setLoadedProvinceCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !values.provinceCode) {
      return;
    }

    let cancelled = false;

    void getWards(values.provinceCode)
      .then((nextWards) => {
        if (!cancelled) {
          setWards(nextWards);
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

  function updateValue<Key extends keyof FormValues>(
    field: Key,
    value: FormValues[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));

    if (field in fieldErrors) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const normalizedValues = {
      ...values,
      label: values.label.trim(),
      contactName: values.contactName.trim(),
      contactPhone: values.contactPhone.trim(),
      addressLine: values.addressLine.trim(),
    };
    const errors = validate(normalizedValues);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      return;
    }

    setValues(normalizedValues);
    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    const input: AddressInput = {
      label: normalizedValues.label,
      contactName: normalizedValues.contactName,
      contactPhone: normalizedValues.contactPhone,
      addressLine: normalizedValues.addressLine,
      provinceCode: normalizedValues.provinceCode,
      wardCode: normalizedValues.wardCode,
    };

    try {
      let savedAddress: UserAddress;

      if (address) {
        savedAddress = await updateAddress(address.id, input);
      } else {
        savedAddress = await createAddress({
          ...input,
          isDefault: normalizedValues.isDefault,
        });
      }

      onSaved(savedAddress);
      onOpenChange(false);
    } catch (error) {
      setFormError(
        error instanceof AddressRequestError
          ? error.message
          : "Không thể lưu địa chỉ. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const title = address ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 sm:max-w-xl">
        <form noValidate onSubmit={handleSubmit}>
          <DialogHeader className="border-b px-5 py-5 sm:px-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MapPinHouseIcon className="size-5" />
              </span>
              <div>
                <DialogTitle className="text-lg font-black">{title}</DialogTitle>
                <DialogDescription className="mt-1 leading-6">
                  Thông tin này sẽ được dùng khi tạo vận đơn.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="grid gap-4 px-5 py-5 sm:px-6">
            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/[0.05] px-3.5 py-3 text-sm leading-6 text-destructive"
              >
                <AlertCircleIcon className="mt-1 size-4 shrink-0" />
                <p>{formError}</p>
              </div>
            ) : null}

            <div className="grid gap-2">
              <Label htmlFor="address-label">Tên gợi nhớ</Label>
              <Input
                id="address-label"
                name="label"
                value={values.label}
                maxLength={100}
                disabled={isSubmitting}
                placeholder="Nhà riêng, Công ty…"
                className="h-11 rounded-xl px-3.5"
                aria-invalid={fieldErrors.label ? true : undefined}
                onChange={(event) => updateValue("label", event.target.value)}
              />
              {fieldErrors.label ? (
                <p className="text-xs text-destructive">{fieldErrors.label}</p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="address-contact-name">Người nhận</Label>
                <Input
                  id="address-contact-name"
                  name="contactName"
                  autoComplete="name"
                  value={values.contactName}
                  maxLength={200}
                  disabled={isSubmitting}
                  placeholder="Nguyễn Văn An"
                  className="h-11 rounded-xl px-3.5"
                  aria-invalid={fieldErrors.contactName ? true : undefined}
                  onChange={(event) =>
                    updateValue("contactName", event.target.value)
                  }
                />
                {fieldErrors.contactName ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.contactName}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="address-contact-phone">Số điện thoại</Label>
                <Input
                  id="address-contact-phone"
                  name="contactPhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={values.contactPhone}
                  maxLength={30}
                  disabled={isSubmitting}
                  placeholder="090 123 4567"
                  className="h-11 rounded-xl px-3.5"
                  aria-invalid={fieldErrors.contactPhone ? true : undefined}
                  onChange={(event) =>
                    updateValue("contactPhone", event.target.value)
                  }
                />
                {fieldErrors.contactPhone ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.contactPhone}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="address-province">Tỉnh / Thành phố</Label>
                <select
                  id="address-province"
                  name="provinceCode"
                  value={values.provinceCode}
                  disabled={isSubmitting}
                  className={selectClassName}
                  aria-invalid={fieldErrors.provinceCode ? true : undefined}
                  onChange={(event) => {
                    setValues((current) => ({
                      ...current,
                      provinceCode: event.target.value,
                      wardCode: "",
                    }));
                    setWards([]);
                    setLoadedProvinceCode("");
                    setFieldErrors((current) => ({
                      ...current,
                      provinceCode: undefined,
                      wardCode: undefined,
                    }));
                    setFormError(null);
                  }}
                >
                  <option value="">Chọn tỉnh/thành</option>
                  {provinces.map((province) => (
                    <option key={province.code} value={province.code}>
                      {province.fullName}
                    </option>
                  ))}
                </select>
                {fieldErrors.provinceCode ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.provinceCode}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="address-ward">Phường / Xã</Label>
                <select
                  id="address-ward"
                  name="wardCode"
                  value={values.wardCode}
                  disabled={
                    isSubmitting || !values.provinceCode || isLoadingWards
                  }
                  className={selectClassName}
                  aria-invalid={fieldErrors.wardCode ? true : undefined}
                  onChange={(event) =>
                    updateValue("wardCode", event.target.value)
                  }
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
                {fieldErrors.wardCode ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.wardCode}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="address-line">Địa chỉ chi tiết</Label>
              <textarea
                id="address-line"
                name="addressLine"
                autoComplete="street-address"
                value={values.addressLine}
                maxLength={500}
                rows={3}
                disabled={isSubmitting}
                placeholder="Số nhà, tên đường, tòa nhà…"
                className="min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
                aria-invalid={fieldErrors.addressLine ? true : undefined}
                onChange={(event) =>
                  updateValue("addressLine", event.target.value)
                }
              />
              {fieldErrors.addressLine ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.addressLine}
                </p>
              ) : null}
            </div>

            {!address ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-muted/35 p-3.5">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={values.isDefault}
                  disabled={isSubmitting}
                  className="mt-0.5 size-4 accent-primary"
                  onChange={(event) =>
                    updateValue("isDefault", event.target.checked)
                  }
                />
                <span>
                  <span className="block text-sm font-bold">
                    Đặt làm địa chỉ mặc định
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                    Địa chỉ đầu tiên luôn được tự động đặt làm mặc định.
                  </span>
                </span>
              </label>
            ) : null}
          </div>

          <DialogFooter className="mx-0 mb-0 rounded-none px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <LoaderCircleIcon className="animate-spin" />
              ) : (
                <CheckIcon />
              )}
              {address ? "Lưu thay đổi" : "Thêm địa chỉ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import {
  AlertCircleIcon,
  BadgeCheckIcon,
  BanIcon,
  Building2Icon,
  CheckCircle2Icon,
  Clock3Icon,
  FileCheck2Icon,
  LoaderCircleIcon,
  RefreshCwIcon,
  SendIcon,
  ShieldCheckIcon,
  StoreIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCurrentCustomer,
  ProfileRequestError,
} from "@/features/auth/api/profile";
import {
  createMerchantApplication,
  getMerchantApplication,
  MerchantRequestError,
  resubmitMerchantApplication,
  updateMerchantApplication,
} from "@/features/merchants/api/merchant-profile";
import type { CurrentUser } from "@/lib/auth/contracts";
import type {
  MerchantProfile,
  MerchantProfileInput,
} from "@/lib/merchants/contracts";

type FormValues = {
  businessName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  taxCode: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues: FormValues = {
  businessName: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  taxCode: "",
};

function valuesFromUser(user: CurrentUser): FormValues {
  return {
    ...emptyValues,
    contactName:
      user.displayName ||
      [user.firstName, user.lastName].filter(Boolean).join(" "),
    contactEmail: user.email,
  };
}

function valuesFromProfile(profile: MerchantProfile): FormValues {
  return {
    businessName: profile.businessName,
    contactName: profile.contactName,
    contactPhone: profile.contactPhone,
    contactEmail: profile.contactEmail ?? "",
    taxCode: profile.taxCode ?? "",
  };
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.businessName || values.businessName.length > 255) {
    errors.businessName =
      "Nhập tên doanh nghiệp hoặc cửa hàng, tối đa 255 ký tự.";
  }

  if (!values.contactName || values.contactName.length > 200) {
    errors.contactName = "Nhập tên người phụ trách, tối đa 200 ký tự.";
  }

  if (!/^[0-9+().\s-]{8,30}$/.test(values.contactPhone)) {
    errors.contactPhone = "Nhập số điện thoại hợp lệ từ 8–30 ký tự.";
  }

  if (
    values.contactEmail &&
    (values.contactEmail.length > 320 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail))
  ) {
    errors.contactEmail = "Nhập email liên hệ hợp lệ.";
  }

  if (values.taxCode.length > 50) {
    errors.taxCode = "Mã số thuế không được vượt quá 50 ký tự.";
  }

  return errors;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function MerchantDetails({ profile }: { profile: MerchantProfile }) {
  const items = [
    ["Tên kinh doanh", profile.businessName],
    ["Người phụ trách", profile.contactName],
    ["Số điện thoại", profile.contactPhone],
    ["Email liên hệ", profile.contactEmail || "Chưa cung cấp"],
    ["Mã số thuế", profile.taxCode || "Chưa cung cấp"],
    ["Cập nhật lúc", formatDate(profile.updatedAt)],
  ];

  return (
    <dl className="mt-6 grid gap-x-6 gap-y-4 border-t pt-6 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs font-semibold text-muted-foreground">
            {label}
          </dt>
          <dd className="mt-1 text-sm font-bold text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MerchantStatusPanel({ profile }: { profile: MerchantProfile }) {
  const status = {
    PendingVerification: {
      icon: Clock3Icon,
      eyebrow: "Đã nhận hồ sơ",
      title: "Đơn đăng ký đang chờ duyệt",
      description:
        "Pavex đang kiểm tra thông tin kinh doanh. Bạn vẫn dùng tài khoản Customer bình thường trong thời gian chờ.",
      iconClass: "bg-amber-100 text-amber-700",
      panelClass: "border-amber-200/70 ",
    },
    Active: {
      icon: BadgeCheckIcon,
      eyebrow: "Đối tác đã xác minh",
      title: "Tài khoản Merchant đã hoạt động",
      description:
        "Quyền Merchant đã được cấp ngay trên tài khoản hiện tại. Bạn không cần đăng xuất hay tạo tài khoản mới.",
      iconClass: "bg-emerald-100 text-emerald-700",
      panelClass: "border-emerald-200/70 ",
    },
    Suspended: {
      icon: BanIcon,
      eyebrow: "Quyền Merchant tạm ngưng",
      title: "Không gian Merchant đang bị tạm ngưng",
      description:
        "Tài khoản Customer của bạn vẫn hoạt động. Liên hệ Pavex để được hỗ trợ mở lại quyền Merchant.",
      iconClass: "bg-orange-100 text-orange-700",
      panelClass: "border-orange-200/70 ",
    },
    Rejected: {
      icon: AlertCircleIcon,
      eyebrow: "Cần bổ sung thông tin",
      title: "Hồ sơ chưa được chấp thuận",
      description:
        "Xem lý do, cập nhật thông tin bên dưới rồi gửi lại để Pavex xét duyệt.",
      iconClass: "bg-red-100 text-red-700",
      panelClass: "border-red-200/70 ",
    },
  }[profile.status];
  const Icon = status.icon;

  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${status.panelClass}`}
    >
      <div className="flex items-start gap-4">
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${status.iconClass}`}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-black tracking-[0.12em] text-muted-foreground uppercase">
            {status.eyebrow}
          </p>
          <h2 className="mt-1 font-heading text-xl font-black tracking-tight">
            {status.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {status.description}
          </p>
        </div>
      </div>

      {profile.statusReason ? (
        <div className="mt-5 rounded-xl border border-current/10 bg-background/75 px-4 py-3 text-sm leading-6">
          <span className="font-bold">Phản hồi từ Pavex:</span>{" "}
          {profile.statusReason}
        </div>
      ) : null}

      {profile.status !== "Rejected" ? (
        <MerchantDetails profile={profile} />
      ) : null}
    </section>
  );
}

function MerchantSkeleton() {
  return (
    <div
      className="grid gap-5 lg:grid-cols-[18rem_1fr]"
      aria-label="Đang tải đăng ký Merchant"
    >
      <Skeleton className="h-72 rounded-2xl" />
      <Skeleton className="h-[32rem] rounded-2xl" />
    </div>
  );
}

export function MerchantOnboarding() {
  const router = useRouter();
  const [profile, setProfile] = useState<MerchantProfile | null>(null);
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    let cancelled = false;

    void getCurrentCustomer()
      .then(async (user) => {
        if (user.profileStatus !== "Completed") {
          router.replace("/complete-profile?returnTo=%2Fmerchant%2Fonboarding");
          return;
        }

        const merchant = await getMerchantApplication();

        if (!cancelled) {
          setProfile(merchant);
          setValues(
            merchant ? valuesFromProfile(merchant) : valuesFromUser(user),
          );
        }
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }

        if (
          (error instanceof ProfileRequestError ||
            error instanceof MerchantRequestError) &&
          error.code === "UNAUTHENTICATED"
        ) {
          router.replace("/login?returnTo=%2Fmerchant%2Fonboarding");
          return;
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : "Không thể tải thông tin Merchant. Vui lòng thử lại.",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  function updateValue<Key extends keyof FormValues>(
    field: Key,
    value: FormValues[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const normalized: FormValues = {
      businessName: values.businessName.trim(),
      contactName: values.contactName.trim(),
      contactPhone: values.contactPhone.trim(),
      contactEmail: values.contactEmail.trim(),
      taxCode: values.taxCode.trim(),
    };
    const errors = validate(normalized);

    if (Object.keys(errors).length > 0) {
      setValues(normalized);
      setFieldErrors(errors);
      setFormError(null);
      return;
    }

    const input: MerchantProfileInput = {
      ...normalized,
      contactEmail: normalized.contactEmail || null,
      taxCode: normalized.taxCode || null,
    };

    setValues(normalized);
    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      const nextProfile = profile
        ? await updateMerchantApplication(input)
        : await createMerchantApplication(input);
      const submittedProfile = profile
        ? await resubmitMerchantApplication()
        : nextProfile;

      setProfile(submittedProfile);
      setValues(valuesFromProfile(submittedProfile));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      if (
        error instanceof MerchantRequestError &&
        error.code === "UNAUTHENTICATED"
      ) {
        router.replace("/login?returnTo=%2Fmerchant%2Fonboarding");
        return;
      }

      setFormError(
        error instanceof MerchantRequestError
          ? error.message
          : "Không thể gửi đăng ký Merchant. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <MerchantSkeleton />;
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/20 p-5"
      >
        <div className="flex items-start gap-3 text-destructive">
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-bold">Không thể tải đăng ký Merchant</p>
            <p className="mt-1 text-sm leading-6">{loadError}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          <RefreshCwIcon />
          Thử lại
        </Button>
      </div>
    );
  }

  const canEdit = !profile || profile.status === "Rejected";

  if (!canEdit && profile) {
    return <MerchantStatusPanel profile={profile} />;
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
      <aside className="rounded-2xl border  p-5 text-white shadow-sm sm:p-6">
        <span className="flex size-12 items-center justify-center rounded-2xl  ring-1 ring-white/15">
          <StoreIcon className="size-6" />
        </span>
        <h2 className="mt-5 font-heading text-xl font-black">
          Bán hàng, Pavex lo giao vận
        </h2>
        <p className="mt-2 text-sm leading-6 text-white/68">
          Dùng chung tài khoản Customer và mở thêm không gian Merchant sau khi
          được xác minh.
        </p>
        <ul className="mt-6 grid gap-4 text-sm">
          {[
            [FileCheck2Icon, "Một hồ sơ, không cần tạo tài khoản mới"],
            [ShieldCheckIcon, "Quyền Merchant chỉ mở sau khi duyệt"],
            [CheckCircle2Icon, "Tài khoản Customer luôn được giữ riêng"],
          ].map(([Icon, text]) => (
            <li key={text as string} className="flex items-start gap-3">
              <Icon className="mt-0.5 size-4 shrink-0 text-brand-accent" />
              <span className="leading-6 text-white/84">{text as string}</span>
            </li>
          ))}
        </ul>
      </aside>

      <div className="grid gap-5">
        {profile ? <MerchantStatusPanel profile={profile} /> : null}

        <form
          className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="flex items-start gap-3 border-b pb-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2Icon className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-black">
                {profile ? "Cập nhật hồ sơ đăng ký" : "Thông tin đối tác"}
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {profile
                  ? "Điều chỉnh theo phản hồi của Pavex trước khi gửi duyệt lại."
                  : "Cung cấp thông tin chính để Pavex xác minh Merchant."}
              </p>
            </div>
          </div>

          {formError ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-destructive/20 px-3.5 py-3 text-sm leading-6 text-destructive"
            >
              <AlertCircleIcon className="mt-1 size-4 shrink-0" />
              <p>{formError}</p>
            </div>
          ) : null}

          <div className="mt-5 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="merchant-business-name">
                Tên doanh nghiệp / cửa hàng
              </Label>
              <Input
                id="merchant-business-name"
                name="businessName"
                value={values.businessName}
                maxLength={255}
                disabled={isSubmitting}
                placeholder="Pavex Store"
                className="h-11 rounded-xl px-3.5"
                aria-invalid={fieldErrors.businessName ? true : undefined}
                onChange={(event) =>
                  updateValue("businessName", event.target.value)
                }
              />
              {fieldErrors.businessName ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.businessName}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="merchant-contact-name">Người phụ trách</Label>
                <Input
                  id="merchant-contact-name"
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
                <Label htmlFor="merchant-contact-phone">Số điện thoại</Label>
                <Input
                  id="merchant-contact-phone"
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
                <Label htmlFor="merchant-contact-email">
                  Email liên hệ{" "}
                  <span className="font-normal text-muted-foreground">
                    (không bắt buộc)
                  </span>
                </Label>
                <Input
                  id="merchant-contact-email"
                  name="contactEmail"
                  type="email"
                  autoComplete="email"
                  value={values.contactEmail}
                  maxLength={320}
                  disabled={isSubmitting}
                  placeholder="merchant@example.com"
                  className="h-11 rounded-xl px-3.5"
                  aria-invalid={fieldErrors.contactEmail ? true : undefined}
                  onChange={(event) =>
                    updateValue("contactEmail", event.target.value)
                  }
                />
                {fieldErrors.contactEmail ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.contactEmail}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="merchant-tax-code">
                  Mã số thuế{" "}
                  <span className="font-normal text-muted-foreground">
                    (không bắt buộc)
                  </span>
                </Label>
                <Input
                  id="merchant-tax-code"
                  name="taxCode"
                  value={values.taxCode}
                  maxLength={50}
                  disabled={isSubmitting}
                  placeholder="0312345678"
                  className="h-11 rounded-xl px-3.5"
                  aria-invalid={fieldErrors.taxCode ? true : undefined}
                  onChange={(event) =>
                    updateValue("taxCode", event.target.value)
                  }
                />
                {fieldErrors.taxCode ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.taxCode}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-xs leading-5 text-muted-foreground">
              Bằng việc gửi hồ sơ, bạn xác nhận thông tin cung cấp là chính xác
              và đồng ý để Pavex xác minh.
            </p>
            <Button
              type="submit"
              size="lg"
              className="h-10 px-4"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoaderCircleIcon className="animate-spin" />
              ) : profile ? (
                <RefreshCwIcon />
              ) : (
                <SendIcon />
              )}
              {isSubmitting
                ? "Đang gửi…"
                : profile
                  ? "Lưu và gửi lại"
                  : "Gửi đăng ký"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

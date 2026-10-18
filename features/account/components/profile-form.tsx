"use client";

import {
  AlertCircleIcon,
  CalendarDaysIcon,
  CameraIcon,
  CheckCircle2Icon,
  LoaderCircleIcon,
  MailCheckIcon,
  SaveIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCurrentCustomer,
  ProfileRequestError,
  updateCustomerProfile,
} from "@/features/auth/api/profile";
import type { CurrentUser, CustomerProfileInput } from "@/lib/auth/contracts";

type ProfileValues = Omit<CustomerProfileInput, "avatarUrl">;
type FieldErrors = Partial<Record<keyof ProfileValues, string>>;

const genderOptions = [
  { value: "Male", label: "Nam" },
  { value: "Female", label: "Nữ" },
  { value: "Other", label: "Khác" },
] as const;

const selectClassName =
  "h-12 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition-shadow focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

const emptyValues: ProfileValues = {
  firstName: "",
  lastName: "",
  displayName: null,
  gender: "" as ProfileValues["gender"],
  dateOfBirth: "",
};

function getToday() {
  const now = new Date();
  const localNow = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localNow.toISOString().slice(0, 10);
}

function validate(values: ProfileValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.firstName || values.firstName.length > 100) {
    errors.firstName = "Vui lòng nhập họ, tối đa 100 ký tự.";
  }

  if (!values.lastName || values.lastName.length > 100) {
    errors.lastName = "Vui lòng nhập tên, tối đa 100 ký tự.";
  }

  if (values.displayName && values.displayName.length > 200) {
    errors.displayName = "Tên hiển thị không được vượt quá 200 ký tự.";
  }

  if (!genderOptions.some(({ value }) => value === values.gender)) {
    errors.gender = "Vui lòng chọn giới tính.";
  }

  if (!values.dateOfBirth || values.dateOfBirth > getToday()) {
    errors.dateOfBirth = "Vui lòng chọn ngày sinh hợp lệ.";
  }

  return errors;
}

function getCustomerName(user: CurrentUser) {
  return (
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email
  );
}

function valuesFromUser(user: CurrentUser): ProfileValues {
  const gender =
    user.gender === "Male" ||
    user.gender === "Female" ||
    user.gender === "Other"
      ? user.gender
      : ("" as ProfileValues["gender"]);

  return {
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    displayName: user.displayName,
    gender,
    dateOfBirth: user.dateOfBirth?.slice(0, 10) ?? "",
  };
}

function getInitials(user: CurrentUser) {
  const parts = getCustomerName(user).split(/\s+/).filter(Boolean);

  if (parts.length > 1) {
    return `${parts[0][0]}${parts.at(-1)?.[0] ?? ""}`.toUpperCase();
  }

  return getCustomerName(user).slice(0, 2).toUpperCase();
}

function formatDate(value: string | null) {
  if (!value) {
    return "Chưa cập nhật";
  }

  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[18rem_1fr]" aria-label="Đang tải hồ sơ">
      <Skeleton className="h-72 rounded-2xl" />
      <div className="rounded-2xl border bg-card p-5 sm:p-6">
        <Skeleton className="h-7 w-48" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-17 rounded-xl" />
          ))}
        </div>
        <Skeleton className="mt-6 h-10 w-36 rounded-lg" />
      </div>
    </div>
  );
}

export function AccountProfile() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [values, setValues] = useState<ProfileValues>(emptyValues);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarInput = useRef<HTMLInputElement>(null);

  async function uploadAvatar(file: File) {
    setAvatarError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Chỉ nhận ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Ảnh đại diện phải nhỏ hơn 2 MB.");
      return;
    }
    const body = new FormData();
    body.append("file", file);
    setAvatarUploading(true);
    try {
      const response = await fetch("/api/auth/avatar", { method: "POST", body });
      const payload = (await response.json().catch(() => null)) as
        | { avatarUrl?: string | null; message?: string }
        | null;
      if (!response.ok) {
        setAvatarError(payload?.message ?? "Không thể tải ảnh lên. Vui lòng thử lại.");
        return;
      }
      setUser((current) => (current ? { ...current, avatarUrl: payload?.avatarUrl ?? null } : current));
      router.refresh();
    } catch {
      setAvatarError("Không thể tải ảnh lên. Vui lòng thử lại.");
    } finally {
      setAvatarUploading(false);
      if (avatarInput.current) avatarInput.current.value = "";
    }
  }

  useEffect(() => {
    let cancelled = false;

    void getCurrentCustomer()
      .then((currentUser) => {
        if (cancelled) {
          return;
        }

        if (currentUser.profileStatus !== "Completed") {
          router.replace(
            "/complete-profile?returnTo=%2Faccount%2Fprofile",
          );
          return;
        }

        setUser(currentUser);
        setValues(valuesFromUser(currentUser));
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }

        if (
          error instanceof ProfileRequestError &&
          error.code === "UNAUTHENTICATED"
        ) {
          router.replace("/login?returnTo=%2Faccount%2Fprofile");
          return;
        }

        setLoadError(
          error instanceof ProfileRequestError
            ? error.message
            : "Không thể tải hồ sơ. Vui lòng thử lại.",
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

  function clearFieldError(field: keyof ProfileValues) {
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function updateValue<Key extends keyof ProfileValues>(
    field: Key,
    value: ProfileValues[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || isSubmitting) {
      return;
    }

    const normalizedValues: ProfileValues = {
      ...values,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      displayName: values.displayName?.trim() || null,
    };
    const errors = validate(normalizedValues);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      setSavedMessage(null);
      return;
    }

    setFieldErrors({});
    setValues(normalizedValues);
    setFormError(null);
    setSavedMessage(null);
    setIsSubmitting(true);

    try {
      const updatedUser = await updateCustomerProfile({
        ...normalizedValues,
        avatarUrl: user.avatarUrl,
      });
      setUser(updatedUser);
      setValues(valuesFromUser(updatedUser));
      setSavedMessage("Hồ sơ của bạn đã được cập nhật.");
      window.dispatchEvent(new Event("pavex:session-updated"));
      router.refresh();
    } catch (error) {
      if (
        error instanceof ProfileRequestError &&
        error.code === "UNAUTHENTICATED"
      ) {
        router.replace("/login?returnTo=%2Faccount%2Fprofile");
        return;
      }

      setFormError(
        error instanceof ProfileRequestError
          ? error.message
          : "Không thể cập nhật hồ sơ. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (loadError || !user) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/20 bg-destructive/[0.05] p-5"
      >
        <div className="flex items-start gap-3 text-destructive">
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-bold">Không thể tải hồ sơ</p>
            <p className="mt-1 text-sm leading-6">
              {loadError ?? "Dữ liệu hồ sơ không hợp lệ."}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
      <aside className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-[0_1.25rem_4rem_-2.5rem_color-mix(in_oklch,var(--foreground)_24%,transparent)]">
        <div className="bg-utility px-5 py-6 text-center text-white">
          <span className="relative mx-auto flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-white/12 text-lg font-black ring-1 ring-white/15">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- served by the Pavex gateway, not a Next.js image source
              <img src={user.avatarUrl} alt="Ảnh đại diện" className="size-full object-cover" />
            ) : (
              getInitials(user)
            )}
            {avatarUploading ? (
              <span className="absolute inset-0 grid place-items-center bg-black/40">
                <LoaderCircleIcon className="size-5 animate-spin" />
              </span>
            ) : null}
          </span>
          <button
            type="button"
            disabled={avatarUploading}
            onClick={() => avatarInput.current?.click()}
            className="mx-auto mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-white/12 px-3 text-xs font-bold ring-1 ring-white/15 transition hover:bg-white/20 disabled:opacity-60"
          >
            <CameraIcon className="size-3.5" />
            {user.avatarUrl ? "Đổi ảnh đại diện" : "Tải ảnh đại diện"}
          </button>
          <input
            ref={avatarInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadAvatar(file);
            }}
          />
          {avatarError ? (
            <p role="alert" className="mt-2 text-xs font-semibold text-red-200">
              {avatarError}
            </p>
          ) : null}
          <p className="mt-4 truncate font-heading text-lg font-black">
            {getCustomerName(user)}
          </p>
          <p className="mt-1 truncate text-xs text-white/65">{user.email}</p>
        </div>
        <dl className="grid gap-4 p-5 text-sm">
          <div className="flex items-start gap-3">
            <MailCheckIcon className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">
                Email
              </dt>
              <dd className="mt-0.5 font-bold">Đã xác minh</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CalendarDaysIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">
                Ngày sinh
              </dt>
              <dd className="mt-0.5 font-bold">{formatDate(user.dateOfBirth)}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">
                Trạng thái hồ sơ
              </dt>
              <dd className="mt-0.5 font-bold">Đã hoàn thiện</dd>
            </div>
          </div>
        </dl>
      </aside>

      <form
        className="rounded-[1.75rem] border border-border/70 bg-card p-5 shadow-[0_1.25rem_4rem_-2.5rem_color-mix(in_oklch,var(--foreground)_24%,transparent)] sm:p-6"
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="flex items-start gap-3 border-b pb-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRoundIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-black">
              Thông tin cá nhân
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Cập nhật thông tin dùng cho tài khoản và giao nhận.
            </p>
          </div>
        </div>

        {savedMessage ? (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-600/20 bg-emerald-500/[0.06] px-4 py-3 text-sm font-semibold text-emerald-700"
          >
            <CheckCircle2Icon className="size-4 shrink-0" />
            {savedMessage}
          </div>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/[0.05] px-4 py-3 text-sm leading-6 text-destructive"
          >
            <AlertCircleIcon className="mt-1 size-4 shrink-0" />
            {formError}
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="account-first-name">Họ</Label>
            <Input
              id="account-first-name"
              name="firstName"
              autoComplete="family-name"
              maxLength={100}
              value={values.firstName}
              disabled={isSubmitting}
              className="h-12 rounded-xl px-3.5"
              aria-invalid={fieldErrors.firstName ? true : undefined}
              onChange={(event) => updateValue("firstName", event.target.value)}
            />
            {fieldErrors.firstName ? (
              <p className="text-xs text-destructive">{fieldErrors.firstName}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="account-last-name">Tên</Label>
            <Input
              id="account-last-name"
              name="lastName"
              autoComplete="given-name"
              maxLength={100}
              value={values.lastName}
              disabled={isSubmitting}
              className="h-12 rounded-xl px-3.5"
              aria-invalid={fieldErrors.lastName ? true : undefined}
              onChange={(event) => updateValue("lastName", event.target.value)}
            />
            {fieldErrors.lastName ? (
              <p className="text-xs text-destructive">{fieldErrors.lastName}</p>
            ) : null}
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="account-display-name">Tên hiển thị</Label>
            <Input
              id="account-display-name"
              name="displayName"
              autoComplete="nickname"
              maxLength={200}
              value={values.displayName ?? ""}
              disabled={isSubmitting}
              placeholder="Tên xuất hiện trên Pavex"
              className="h-12 rounded-xl px-3.5"
              aria-invalid={fieldErrors.displayName ? true : undefined}
              onChange={(event) =>
                updateValue("displayName", event.target.value || null)
              }
            />
            {fieldErrors.displayName ? (
              <p className="text-xs text-destructive">
                {fieldErrors.displayName}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="account-gender">Giới tính</Label>
            <select
              id="account-gender"
              name="gender"
              value={values.gender}
              disabled={isSubmitting}
              className={selectClassName}
              aria-invalid={fieldErrors.gender ? true : undefined}
              onChange={(event) => {
                const gender = event.target.value;
                updateValue(
                  "gender",
                  gender === "Male" || gender === "Female" || gender === "Other"
                    ? gender
                    : ("" as ProfileValues["gender"]),
                );
              }}
            >
              <option value="">Chọn giới tính</option>
              {genderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {fieldErrors.gender ? (
              <p className="text-xs text-destructive">{fieldErrors.gender}</p>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="account-date-of-birth">Ngày sinh</Label>
            <Input
              id="account-date-of-birth"
              name="dateOfBirth"
              type="date"
              autoComplete="bday"
              max={getToday()}
              value={values.dateOfBirth}
              disabled={isSubmitting}
              className="h-12 rounded-xl px-3.5"
              aria-invalid={fieldErrors.dateOfBirth ? true : undefined}
              onChange={(event) =>
                updateValue("dateOfBirth", event.target.value)
              }
            />
            {fieldErrors.dateOfBirth ? (
              <p className="text-xs text-destructive">
                {fieldErrors.dateOfBirth}
              </p>
            ) : null}
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="account-email">Email tài khoản</Label>
            <div className="relative">
              <Input
                id="account-email"
                type="email"
                value={user.email}
                disabled
                className="h-12 rounded-xl pr-32 pl-3.5"
              />
              <span className="absolute top-1/2 right-3 inline-flex -translate-y-1/2 items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2Icon className="size-3.5" />
                Đã xác minh
              </span>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Email đăng nhập không thể tự đổi. Nếu cần đổi email, hãy gửi yêu cầu cho bộ phận hỗ trợ.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t pt-5">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <SaveIcon />
            )}
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </div>
  );
}

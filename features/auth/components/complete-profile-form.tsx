"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  completeCustomerProfile,
  getCurrentCustomer,
  ProfileRequestError,
} from "@/features/auth/api/profile";
import type { CurrentUser, CustomerProfileInput } from "@/lib/auth/contracts";

type CompleteProfileFormProps = {
  returnTo: string;
};

type ProfileValues = Omit<CustomerProfileInput, "avatarUrl">;
type FieldErrors = Partial<Record<keyof ProfileValues, string>>;

const genderOptions = [
  { value: "Male", label: "Nam" },
  { value: "Female", label: "Nữ" },
  { value: "Other", label: "Khác" },
] as const;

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

function LoadingProfileForm() {
  return (
    <div className="mt-7 grid gap-4" aria-label="Đang tải hồ sơ">
      <Skeleton className="h-16 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-17 rounded-xl" />
        <Skeleton className="h-17 rounded-xl" />
      </div>
      <Skeleton className="h-17 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-17 rounded-xl" />
        <Skeleton className="h-17 rounded-xl" />
      </div>
      <Skeleton className="h-12 rounded-xl" />
    </div>
  );
}

export function CompleteProfileForm({ returnTo }: CompleteProfileFormProps) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const currentUser = await getCurrentCustomer();

        if (cancelled) {
          return;
        }

        if (!currentUser.emailVerified) {
          router.replace(
            `/verify-email?email=${encodeURIComponent(currentUser.email)}`,
          );
          return;
        }

        if (currentUser.profileStatus === "Completed") {
          router.replace(returnTo);
          return;
        }

        setUser(currentUser);
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (
          error instanceof ProfileRequestError &&
          error.code === "UNAUTHENTICATED"
        ) {
          router.replace(
            `/login?returnTo=${encodeURIComponent("/complete-profile")}`,
          );
          return;
        }

        setLoadError(
          error instanceof ProfileRequestError
            ? error.message
            : "Không thể tải hồ sơ. Vui lòng thử lại.",
        );
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [returnTo, router]);

  function clearFieldError(field: keyof ProfileValues) {
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
    const firstField = [
      "firstName",
      "lastName",
      "displayName",
      "gender",
      "dateOfBirth",
    ].find((field) => errors[field as keyof ProfileValues]);
    const element = firstField ? form.elements.namedItem(firstField) : null;

    if (element instanceof HTMLElement) {
      element.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const gender = String(formData.get("gender") ?? "");
    const values: ProfileValues = {
      firstName: String(formData.get("firstName") ?? "").trim(),
      lastName: String(formData.get("lastName") ?? "").trim(),
      displayName: String(formData.get("displayName") ?? "").trim() || null,
      gender:
        gender === "Male" || gender === "Female" || gender === "Other"
          ? gender
          : ("" as ProfileValues["gender"]),
      dateOfBirth: String(formData.get("dateOfBirth") ?? ""),
    };
    const errors = validate(values);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      focusFirstError(form, errors);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      await completeCustomerProfile({
        ...values,
        avatarUrl: user.avatarUrl,
      });
      router.replace(returnTo);
      router.refresh();
    } catch (error) {
      if (
        error instanceof ProfileRequestError &&
        error.code === "UNAUTHENTICATED"
      ) {
        router.replace(
          `/login?returnTo=${encodeURIComponent("/complete-profile")}`,
        );
        return;
      }

      setFormError(
        error instanceof ProfileRequestError
          ? error.message
          : "Không thể hoàn thiện hồ sơ. Vui lòng thử lại.",
      );
      setIsSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="mt-7 rounded-[1.5rem] border border-destructive/20 bg-destructive/[0.05] p-5"
      >
        <div className="flex items-start gap-3 text-destructive">
          <AlertCircleIcon className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-bold">Không thể tải hồ sơ</p>
            <p className="mt-1 text-sm leading-6">{loadError}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4 rounded-xl font-bold"
          onClick={() => window.location.reload()}
        >
          Thử lại
        </Button>
      </div>
    );
  }

  if (!user) {
    return <LoadingProfileForm />;
  }

  return (
    <form className="mt-7 grid gap-4" noValidate onSubmit={handleSubmit}>
      <div className="flex items-center gap-3 rounded-xl border bg-muted/45 px-4 py-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ShieldCheckIcon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">
            Email đã xác minh
          </p>
          <p className="truncate text-sm font-bold text-foreground">{user.email}</p>
        </div>
      </div>

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm leading-6 text-destructive"
        >
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
          <p>{formError}</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="profile-first-name">Họ</Label>
          <Input
            id="profile-first-name"
            name="firstName"
            autoComplete="family-name"
            maxLength={100}
            disabled={isSubmitting}
            defaultValue={user.firstName ?? ""}
            aria-invalid={fieldErrors.firstName ? true : undefined}
            aria-describedby={
              fieldErrors.firstName ? "profile-first-name-error" : undefined
            }
            placeholder="Nguyễn"
            className="h-12 rounded-xl px-3.5"
            onChange={() => clearFieldError("firstName")}
          />
          {fieldErrors.firstName ? (
            <p
              id="profile-first-name-error"
              className="text-xs leading-5 text-destructive"
            >
              {fieldErrors.firstName}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="profile-last-name">Tên</Label>
          <Input
            id="profile-last-name"
            name="lastName"
            autoComplete="given-name"
            maxLength={100}
            disabled={isSubmitting}
            defaultValue={user.lastName ?? ""}
            aria-invalid={fieldErrors.lastName ? true : undefined}
            aria-describedby={
              fieldErrors.lastName ? "profile-last-name-error" : undefined
            }
            placeholder="Văn An"
            className="h-12 rounded-xl px-3.5"
            onChange={() => clearFieldError("lastName")}
          />
          {fieldErrors.lastName ? (
            <p
              id="profile-last-name-error"
              className="text-xs leading-5 text-destructive"
            >
              {fieldErrors.lastName}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="profile-display-name">
          Tên hiển thị <span className="font-normal text-muted-foreground">(tùy chọn)</span>
        </Label>
        <div className="relative">
          <UserRoundIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="profile-display-name"
            name="displayName"
            autoComplete="nickname"
            maxLength={200}
            disabled={isSubmitting}
            defaultValue={user.displayName ?? ""}
            aria-invalid={fieldErrors.displayName ? true : undefined}
            aria-describedby={
              fieldErrors.displayName ? "profile-display-name-error" : undefined
            }
            placeholder="Tên bạn muốn Pavex hiển thị"
            className="h-12 rounded-xl pr-3.5 pl-10"
            onChange={() => clearFieldError("displayName")}
          />
        </div>
        {fieldErrors.displayName ? (
          <p
            id="profile-display-name-error"
            className="text-xs leading-5 text-destructive"
          >
            {fieldErrors.displayName}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="profile-gender">Giới tính</Label>
          <select
            id="profile-gender"
            name="gender"
            disabled={isSubmitting}
            defaultValue={user.gender === "Unspecified" ? "" : user.gender}
            aria-invalid={fieldErrors.gender ? true : undefined}
            aria-describedby={fieldErrors.gender ? "profile-gender-error" : undefined}
            className="h-12 w-full rounded-xl border border-input bg-transparent px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
            onChange={() => clearFieldError("gender")}
          >
            <option value="" disabled>
              Chọn giới tính
            </option>
            {genderOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldErrors.gender ? (
            <p id="profile-gender-error" className="text-xs leading-5 text-destructive">
              {fieldErrors.gender}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="profile-date-of-birth">Ngày sinh</Label>
          <div className="relative">
            <CalendarDaysIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="profile-date-of-birth"
              name="dateOfBirth"
              type="date"
              autoComplete="bday"
              max={getToday()}
              disabled={isSubmitting}
              defaultValue={user.dateOfBirth ?? ""}
              aria-invalid={fieldErrors.dateOfBirth ? true : undefined}
              aria-describedby={
                fieldErrors.dateOfBirth
                  ? "profile-date-of-birth-error"
                  : undefined
              }
              className="h-12 rounded-xl pr-3.5 pl-10"
              onChange={() => clearFieldError("dateOfBirth")}
            />
          </div>
          {fieldErrors.dateOfBirth ? (
            <p
              id="profile-date-of-birth-error"
              className="text-xs leading-5 text-destructive"
            >
              {fieldErrors.dateOfBirth}
            </p>
          ) : null}
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-2 h-12 rounded-xl text-sm font-bold"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <LoaderCircleIcon className="animate-spin" data-icon="inline-start" />
            Đang lưu hồ sơ...
          </>
        ) : (
          <>
            Hoàn tất hồ sơ
            <ArrowRightIcon data-icon="inline-end" />
          </>
        )}
      </Button>
    </form>
  );
}

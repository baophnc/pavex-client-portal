"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleIcon,
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
  LoaderCircleIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  changeAccountPassword,
  SecurityRequestError,
} from "@/features/account/api/security";
import { useAccountSession } from "@/features/account/components/account-provider";
import {
  getPasswordPolicyChecks,
  meetsPasswordPolicy,
} from "@/lib/auth/password-policy";
import { cn } from "@/lib/utils";

type FieldErrors = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

const passwordRequirements = [
  { key: "minLength", label: "Ít nhất 8 ký tự" },
  { key: "uppercase", label: "Một chữ hoa" },
  { key: "lowercase", label: "Một chữ thường" },
  { key: "digit", label: "Một chữ số" },
  { key: "special", label: "Một ký tự đặc biệt" },
] as const;

export function ChangePasswordForm() {
  const { clear } = useAccountSession();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const passwordChecks = getPasswordPolicyChecks(newPassword);

  function focusField(form: HTMLFormElement, name: string) {
    const field = form.elements.namedItem(name);

    if (field instanceof HTMLElement) {
      field.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const errors: FieldErrors = {};

    if (!currentPassword) {
      errors.currentPassword = "Vui lòng nhập mật khẩu hiện tại.";
    }

    if (!meetsPasswordPolicy(newPassword)) {
      errors.newPassword = "Mật khẩu mới chưa đáp ứng đầy đủ yêu cầu bảo mật.";
    } else if (newPassword === currentPassword) {
      errors.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại.";
    }

    if (confirmPassword !== newPassword) {
      errors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      focusField(
        form,
        errors.currentPassword
          ? "currentPassword"
          : errors.newPassword
            ? "newPassword"
            : "confirmPassword",
      );
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      await changeAccountPassword({ currentPassword, newPassword });
      clear();
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsComplete(true);
    } catch (error) {
      setFormError(
        error instanceof SecurityRequestError
          ? error.message
          : "Không thể đổi mật khẩu. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isComplete) {
    return (
      <div
        className="rounded-3xl border border-emerald-600/20 bg-emerald-600/[0.05] p-5 sm:p-7"
        role="status"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-600/10 text-emerald-700">
          <ShieldCheckIcon className="size-6" />
        </span>
        <h2 className="mt-5 font-heading text-xl font-black tracking-tight text-foreground">
          Mật khẩu đã được thay đổi
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Để bảo vệ tài khoản, Pavex đã đăng xuất tất cả phiên trên các thiết bị.
          Hãy đăng nhập lại bằng mật khẩu mới để tiếp tục.
        </p>
        <Button
          render={<Link href="/login?returnTo=%2Faccount%2Fsecurity" />}
          nativeButton={false}
          className="mt-5 h-11 rounded-xl font-bold"
        >
          Đăng nhập lại
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-[0_1.25rem_4rem_-2.5rem_color-mix(in_oklch,var(--foreground)_24%,transparent)]">
      <div className="border-b bg-muted/30 px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <KeyRoundIcon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-black tracking-tight sm:text-xl">
              Đổi mật khẩu
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Sử dụng một mật khẩu mạnh mà bạn chưa dùng cho tài khoản này.
            </p>
          </div>
        </div>
      </div>

      <form
        className="grid gap-5 px-5 py-6 sm:px-7 sm:py-7"
        noValidate
        onSubmit={handleSubmit}
      >
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm leading-6 text-destructive"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <PasswordField
          id="current-password"
          name="currentPassword"
          label="Mật khẩu hiện tại"
          value={currentPassword}
          visible={showCurrentPassword}
          disabled={isSubmitting}
          error={fieldErrors.currentPassword}
          autoComplete="current-password"
          placeholder="Nhập mật khẩu hiện tại"
          onToggleVisibility={() =>
            setShowCurrentPassword((current) => !current)
          }
          onChange={(value) => {
            setCurrentPassword(value);
            if (fieldErrors.currentPassword) {
              setFieldErrors((current) => ({
                ...current,
                currentPassword: undefined,
              }));
            }
          }}
        />

        <div className="grid gap-2">
          <PasswordField
            id="new-password"
            name="newPassword"
            label="Mật khẩu mới"
            value={newPassword}
            visible={showNewPassword}
            disabled={isSubmitting}
            error={fieldErrors.newPassword}
            autoComplete="new-password"
            placeholder="Tạo mật khẩu mới"
            describedBy="change-password-requirements"
            onToggleVisibility={() => setShowNewPassword((current) => !current)}
            onChange={(value) => {
              setNewPassword(value);
              if (fieldErrors.newPassword) {
                setFieldErrors((current) => ({
                  ...current,
                  newPassword: undefined,
                }));
              }
            }}
          />

          <div
            id="change-password-requirements"
            className="grid grid-cols-1 gap-x-4 gap-y-1 min-[420px]:grid-cols-2"
          >
            {passwordRequirements.map(({ key, label }) => {
              const isMet = passwordChecks[key];
              const Icon = isMet ? CheckIcon : CircleIcon;

              return (
                <p
                  key={key}
                  className={cn(
                    "flex items-center gap-1.5 text-[0.72rem] leading-5 text-muted-foreground",
                    isMet && "text-emerald-700",
                  )}
                >
                  <Icon className="size-3 shrink-0" />
                  {label}
                </p>
              );
            })}
          </div>
        </div>

        <PasswordField
          id="confirm-password"
          name="confirmPassword"
          label="Xác nhận mật khẩu mới"
          value={confirmPassword}
          visible={showNewPassword}
          disabled={isSubmitting}
          error={fieldErrors.confirmPassword}
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu mới"
          onToggleVisibility={() => setShowNewPassword((current) => !current)}
          onChange={(value) => {
            setConfirmPassword(value);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((current) => ({
                ...current,
                confirmPassword: undefined,
              }));
            }
          }}
        />

        <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground sm:max-w-sm">
            Sau khi đổi mật khẩu, tất cả thiết bị sẽ cần đăng nhập lại.
          </p>
          <Button
            type="submit"
            className="h-12 rounded-xl px-5 font-bold sm:min-w-40"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircleIcon
                  className="animate-spin"
                  data-icon="inline-start"
                />
                Đang cập nhật...
              </>
            ) : (
              "Đổi mật khẩu"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  visible: boolean;
  disabled: boolean;
  error?: string;
  autoComplete: "current-password" | "new-password";
  placeholder: string;
  describedBy?: string;
  onChange: (value: string) => void;
  onToggleVisibility: () => void;
};

function PasswordField({
  id,
  name,
  label,
  value,
  visible,
  disabled,
  error,
  autoComplete,
  placeholder,
  describedBy,
  onChange,
  onToggleVisibility,
}: PasswordFieldProps) {
  const errorId = `${id}-error`;
  const ariaDescribedBy = [describedBy, error ? errorId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={ariaDescribedBy}
          placeholder={placeholder}
          className="h-12 rounded-xl px-3.5 pr-12"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          disabled={disabled}
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
          onClick={onToggleVisibility}
        >
          {visible ? (
            <EyeOffIcon className="size-4" />
          ) : (
            <EyeIcon className="size-4" />
          )}
        </button>
      </div>
      {error ? (
        <p id={errorId} className="text-xs leading-5 text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleIcon,
  CircleCheckIcon,
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
  UserRoundCheckIcon,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InvitationRequestError,
  acceptInvitation,
} from "@/features/auth/api/invitation";
import {
  getPasswordPolicyChecks,
  meetsPasswordPolicy,
} from "@/lib/auth/password-policy";
import { cn } from "@/lib/utils";

type AcceptInviteFormProps = {
  token: string | null;
};

type FieldErrors = {
  password?: string;
  confirmPassword?: string;
};

const passwordRequirements = [
  { key: "minLength", label: "Ít nhất 8 ký tự" },
  { key: "uppercase", label: "Một chữ hoa" },
  { key: "lowercase", label: "Một chữ thường" },
  { key: "digit", label: "Một chữ số" },
  { key: "special", label: "Một ký tự đặc biệt" },
] as const;

export function AcceptInviteForm({ token }: AcceptInviteFormProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const passwordChecks = getPasswordPolicyChecks(password);

  useEffect(() => {
    if (token) {
      window.history.replaceState(null, "", "/accept-invite");
    }
  }, [token]);

  function focusField(form: HTMLFormElement, name: string) {
    const field = form.elements.namedItem(name);

    if (field instanceof HTMLElement) {
      field.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token || isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    const errors: FieldErrors = {};

    if (!meetsPasswordPolicy(password)) {
      errors.password = "Mật khẩu chưa đáp ứng đầy đủ yêu cầu bảo mật.";
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      focusField(form, errors.password ? "password" : "confirmPassword");
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      await acceptInvitation({ token, password });
      setIsComplete(true);
      setPassword("");
    } catch (error) {
      setFormError(
        error instanceof InvitationRequestError
          ? error.message
          : "Không thể kích hoạt tài khoản. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div
        className="mt-8 rounded-[1.5rem] border border-destructive/20 bg-destructive/[0.05] p-5 sm:p-6"
        role="alert"
      >
        <span className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertCircleIcon className="size-5" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-black text-foreground">
          Liên kết mời không hợp lệ
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Liên kết mời bị thiếu hoặc không hợp lệ. Hãy mở lại liên kết trong
          email được Pavex gửi cho bạn.
        </p>
        <Button
          render={<Link href="/login" />}
          nativeButton={false}
          variant="outline"
          className="mt-5 rounded-xl font-bold"
        >
          Về trang đăng nhập
        </Button>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div
        className="mt-8 rounded-[1.5rem] border border-emerald-600/20 bg-emerald-600/[0.06] p-5 sm:p-6"
        role="status"
      >
        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
          <UserRoundCheckIcon className="size-5" />
        </span>
        <div className="mt-4 flex items-center gap-2 text-emerald-700">
          <CircleCheckIcon className="size-4" />
          <span className="text-xs font-bold uppercase tracking-[0.12em]">
            Kích hoạt thành công
          </span>
        </div>
        <h2 className="mt-2 font-heading text-lg font-black text-foreground">
          Tài khoản đã sẵn sàng
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Mật khẩu đã được thiết lập và email của tài khoản đã được xác minh.
          Bạn có thể đăng nhập để tiếp tục.
        </p>
        <Button
          render={<Link href="/login" />}
          nativeButton={false}
          className="mt-5 rounded-xl font-bold"
        >
          Đăng nhập ngay
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    );
  }

  return (
    <form className="mt-7 grid gap-4" noValidate onSubmit={handleSubmit}>
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm leading-6 text-destructive"
        >
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
          <p>{formError}</p>
        </div>
      ) : null}

      <div className="rounded-2xl border bg-muted/35 p-4 text-sm leading-6 text-muted-foreground">
        <p className="font-bold text-foreground">Thiết lập mật khẩu của bạn</p>
        <p className="mt-1">
          Sau khi kích hoạt, hãy dùng tài khoản trong email lời mời và mật khẩu
          này để đăng nhập Pavex.
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="invitation-password">Mật khẩu</Label>
        <div className="relative">
          <Input
            id="invitation-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            disabled={isSubmitting}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={
              fieldErrors.password
                ? "invitation-password-requirements invitation-password-error"
                : "invitation-password-requirements"
            }
            placeholder="Tạo mật khẩu an toàn"
            className="h-12 rounded-xl px-3.5 pr-12"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((current) => ({
                  ...current,
                  password: undefined,
                }));
              }
            }}
          />
          <button
            type="button"
            disabled={isSubmitting}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={showPassword}
            className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? (
              <EyeOffIcon className="size-4" />
            ) : (
              <EyeIcon className="size-4" />
            )}
          </button>
        </div>
        <div
          id="invitation-password-requirements"
          className="grid gap-x-3 gap-y-1 sm:grid-cols-2"
        >
          {passwordRequirements.map(({ key, label }) => {
            const isMet = passwordChecks[key];
            const Icon = isMet ? CheckIcon : CircleIcon;

            return (
              <p
                key={key}
                className={cn(
                  "flex items-center gap-1.5 text-[0.7rem] leading-5 text-muted-foreground",
                  isMet && "text-emerald-700",
                )}
              >
                <Icon className="size-3 shrink-0" />
                {label}
              </p>
            );
          })}
        </div>
        {fieldErrors.password ? (
          <p
            id="invitation-password-error"
            className="text-xs leading-5 text-destructive"
          >
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="confirm-invitation-password">Xác nhận mật khẩu</Label>
        <Input
          id="confirm-invitation-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          disabled={isSubmitting}
          aria-invalid={fieldErrors.confirmPassword ? true : undefined}
          aria-describedby={
            fieldErrors.confirmPassword
              ? "confirm-invitation-password-error"
              : undefined
          }
          placeholder="Nhập lại mật khẩu"
          className="h-12 rounded-xl px-3.5"
          onChange={() => {
            if (fieldErrors.confirmPassword) {
              setFieldErrors((current) => ({
                ...current,
                confirmPassword: undefined,
              }));
            }
          }}
        />
        {fieldErrors.confirmPassword ? (
          <p
            id="confirm-invitation-password-error"
            className="text-xs leading-5 text-destructive"
          >
            {fieldErrors.confirmPassword}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-1 h-12 rounded-xl text-sm font-bold"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <LoaderCircleIcon className="animate-spin" data-icon="inline-start" />
            Đang kích hoạt...
          </>
        ) : (
          <>
            Kích hoạt tài khoản
            <ArrowRightIcon data-icon="inline-end" />
          </>
        )}
      </Button>
    </form>
  );
}

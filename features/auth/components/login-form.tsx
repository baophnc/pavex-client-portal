"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
  LockKeyholeIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  login,
  LoginRequestError,
  type LoginInput,
} from "@/features/auth/api/login";

type LoginFormProps = {
  returnTo: string;
};

type FieldErrors = Partial<Record<keyof LoginInput, string>>;

function validate(values: LoginInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.login.trim()) {
    errors.login = "Vui lòng nhập email hoặc tên đăng nhập.";
  }

  if (!values.password) {
    errors.password = "Vui lòng nhập mật khẩu.";
  }

  return errors;
}

export function LoginForm({ returnTo }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const values: LoginInput = {
      login: String(formData.get("login") ?? ""),
      password: String(formData.get("password") ?? ""),
    };
    const errors = validate(values);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      const firstInvalidField = errors.login ? "login" : "password";
      const field = form.elements.namedItem(firstInvalidField);

      if (field instanceof HTMLElement) {
        field.focus();
      }

      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      const user = await login(values);
      const destination =
        user.profileStatus === "Incomplete"
          ? `/complete-profile?returnTo=${encodeURIComponent(returnTo)}`
          : returnTo;

      router.replace(destination);
      router.refresh();
    } catch (error) {
      if (
        error instanceof LoginRequestError &&
        error.code === "EMAIL_NOT_VERIFIED"
      ) {
        router.replace(
          `/verify-email?email=${encodeURIComponent(values.login.trim().toLowerCase())}`,
        );
        return;
      }

      setFormError(
        error instanceof LoginRequestError
          ? error.message
          : "Không thể đăng nhập. Vui lòng thử lại.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm leading-6 text-destructive"
        >
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
          <p>{formError}</p>
        </div>
      ) : null}

      <div className="grid gap-2">
        <Label htmlFor="login">Email hoặc tên đăng nhập</Label>
        <Input
          id="login"
          name="login"
          type="text"
          autoCapitalize="none"
          autoComplete="username"
          spellCheck={false}
          disabled={isSubmitting}
          aria-invalid={fieldErrors.login ? true : undefined}
          aria-describedby={fieldErrors.login ? "login-error" : undefined}
          placeholder="ban@example.com hoặc tên đăng nhập"
          className="h-12 rounded-xl px-3.5"
          onChange={() => {
            if (fieldErrors.login) {
              setFieldErrors((current) => ({ ...current, login: undefined }));
            }
          }}
        />
        {fieldErrors.login ? (
          <p id="login-error" className="text-xs leading-5 text-destructive">
            {fieldErrors.login}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="password">Mật khẩu</Label>
          <Link
            href="/forgot-password"
            className="rounded text-xs font-bold text-primary outline-none underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            Quên mật khẩu?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            disabled={isSubmitting}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={fieldErrors.password ? "password-error" : undefined}
            placeholder="Nhập mật khẩu"
            className="h-12 rounded-xl px-3.5 pr-12"
            onChange={() => {
              if (fieldErrors.password) {
                setFieldErrors((current) => ({ ...current, password: undefined }));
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
        {fieldErrors.password ? (
          <p id="password-error" className="text-xs leading-5 text-destructive">
            {fieldErrors.password}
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
            Đang đăng nhập...
          </>
        ) : (
          <>
            Đăng nhập
            <ArrowRightIcon data-icon="inline-end" />
          </>
        )}
      </Button>

      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <LockKeyholeIcon className="size-3.5 text-emerald-600" />
        Thông tin phiên không được lưu trong JavaScript.
      </p>
    </form>
  );
}

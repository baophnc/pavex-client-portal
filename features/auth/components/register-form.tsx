"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleIcon,
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  registerCustomer,
  RegistrationRequestError,
  type RegistrationInput,
} from "@/features/auth/api/registration";
import {
  getPasswordPolicyChecks,
  meetsPasswordPolicy,
} from "@/lib/auth/password-policy";
import { cn } from "@/lib/utils";

type RegistrationValues = RegistrationInput & {
  confirmPassword: string;
};

type FieldErrors = Partial<Record<keyof RegistrationValues, string>>;

const passwordRequirements = [
  { key: "minLength", label: "Ít nhất 8 ký tự" },
  { key: "uppercase", label: "Một chữ hoa" },
  { key: "lowercase", label: "Một chữ thường" },
  { key: "digit", label: "Một chữ số" },
  { key: "special", label: "Một ký tự đặc biệt" },
] as const;

function validate(values: RegistrationValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Vui lòng nhập địa chỉ email hợp lệ.";
  }

  if (!meetsPasswordPolicy(values.password)) {
    errors.password = "Mật khẩu chưa đáp ứng đầy đủ yêu cầu bảo mật.";
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Mật khẩu xác nhận không khớp.";
  }

  return errors;
}

export function RegisterForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const passwordChecks = getPasswordPolicyChecks(password);

  function focusField(form: HTMLFormElement, name: string) {
    const field = form.elements.namedItem(name);

    if (field instanceof HTMLElement) {
      field.focus();
    }
  }

  function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
    if (errors.email) {
      focusField(form, "email");
    } else if (errors.password) {
      focusField(form, "password");
    } else if (errors.confirmPassword) {
      focusField(form, "confirmPassword");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const values: RegistrationValues = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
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
      await registerCustomer({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      router.push(
        `/verify-email?email=${encodeURIComponent(values.email.trim().toLowerCase())}`,
      );
    } catch (error) {
      if (
        error instanceof RegistrationRequestError &&
        error.code === "EMAIL_ALREADY_REGISTERED"
      ) {
        setFieldErrors({ email: error.message });
        setIsSubmitting(false);
        requestAnimationFrame(() => focusField(form, "email"));
        return;
      } else {
        setFormError(
          error instanceof RegistrationRequestError
            ? error.message
            : "Không thể đăng ký. Vui lòng thử lại.",
        );
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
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
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
          name="email"
          type="email"
          autoCapitalize="none"
          autoComplete="email"
          spellCheck={false}
          disabled={isSubmitting}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
          placeholder="ban@example.com"
          className="h-12 rounded-xl px-3.5"
          onChange={() => {
            if (fieldErrors.email) {
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }
          }}
        />
        {fieldErrors.email ? (
          <p id="register-email-error" className="text-xs leading-5 text-destructive">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-password">Mật khẩu</Label>
        <div className="relative">
          <Input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            disabled={isSubmitting}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={
              fieldErrors.password
                ? "password-requirements register-password-error"
                : "password-requirements"
            }
            placeholder="Tạo mật khẩu an toàn"
            className="h-12 rounded-xl px-3.5 pr-12"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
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
        <div id="password-requirements" className="grid gap-x-3 gap-y-1 sm:grid-cols-2">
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
            id="register-password-error"
            className="text-xs leading-5 text-destructive"
          >
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="confirm-password">Xác nhận mật khẩu</Label>
        <Input
          id="confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          disabled={isSubmitting}
          aria-invalid={fieldErrors.confirmPassword ? true : undefined}
          aria-describedby={
            fieldErrors.confirmPassword ? "confirm-password-error" : undefined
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
          <p id="confirm-password-error" className="text-xs leading-5 text-destructive">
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
            Đang tạo tài khoản...
          </>
        ) : (
          <>
            Tạo tài khoản
            <ArrowRightIcon data-icon="inline-end" />
          </>
        )}
      </Button>
    </form>
  );
}

"use client";

import {
  AlertCircleIcon,
  ArrowRightIcon,
  LoaderCircleIcon,
  MailCheckIcon,
  MailIcon,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PasswordRecoveryRequestError,
  requestPasswordReset,
} from "@/features/auth/api/password-recovery";

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function ForgotPasswordForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();

    if (!isValidEmail(email)) {
      setEmailError("Vui lòng nhập địa chỉ email hợp lệ.");
      setFormError(null);
      const field = form.elements.namedItem("email");

      if (field instanceof HTMLElement) {
        field.focus();
      }

      return;
    }

    setEmailError(null);
    setFormError(null);
    setIsSubmitting(true);

    try {
      await requestPasswordReset(email);
      setSubmittedEmail(email);
    } catch (error) {
      setFormError(
        error instanceof PasswordRecoveryRequestError
          ? error.message
          : "Không thể gửi yêu cầu. Vui lòng thử lại.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submittedEmail) {
    return (
      <div
        className="mt-8 rounded-[1.5rem] border border-emerald-600/20 bg-emerald-600/[0.06] p-5 sm:p-6"
        role="status"
      >
        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
          <MailCheckIcon className="size-5" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-black text-foreground">
          Kiểm tra hộp thư của bạn
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Nếu tài khoản <span className="font-semibold text-foreground">{submittedEmail}</span>{" "}
          tồn tại, Pavex đã gửi một liên kết đặt lại mật khẩu. Hãy kiểm tra cả
          thư rác nếu bạn chưa thấy email.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button
            render={<Link href="/login" />}
            nativeButton={false}
            className="rounded-xl font-bold"
          >
            Quay lại đăng nhập
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl font-bold"
            onClick={() => setSubmittedEmail(null)}
          >
            Dùng email khác
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form className="mt-8 grid gap-5" noValidate onSubmit={handleSubmit}>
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
        <Label htmlFor="recovery-email">Email đã đăng ký</Label>
        <div className="relative">
          <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="recovery-email"
            name="email"
            type="email"
            autoCapitalize="none"
            autoComplete="email"
            spellCheck={false}
            disabled={isSubmitting}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "recovery-email-error" : undefined}
            placeholder="ban@example.com"
            className="h-12 rounded-xl pr-3.5 pl-10"
            onChange={() => {
              if (emailError) {
                setEmailError(null);
              }
            }}
          />
        </div>
        {emailError ? (
          <p
            id="recovery-email-error"
            className="text-xs leading-5 text-destructive"
          >
            {emailError}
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
            Đang gửi liên kết...
          </>
        ) : (
          <>
            Gửi liên kết đặt lại
            <ArrowRightIcon data-icon="inline-end" />
          </>
        )}
      </Button>
    </form>
  );
}

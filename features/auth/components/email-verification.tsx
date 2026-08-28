"use client";

import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CircleCheckIcon,
  LoaderCircleIcon,
  MailCheckIcon,
  SendIcon,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  RegistrationRequestError,
  resendVerification,
  verifyEmail,
} from "@/features/auth/api/registration";

type VerificationPanelProps = {
  initialEmail?: string;
  initiallyVerified?: boolean;
  token?: string;
};

type VerificationState = "pending" | "verifying" | "verified" | "error";

export function VerificationPanel({
  initialEmail = "",
  initiallyVerified = false,
  token,
}: VerificationPanelProps) {
  const startedVerification = useRef(false);
  const [state, setState] = useState<VerificationState>(
    token ? "verifying" : initiallyVerified ? "verified" : "pending",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [email, setEmail] = useState(initialEmail);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token || startedVerification.current) {
      return;
    }

    startedVerification.current = true;
    window.history.replaceState(null, "", "/verify-email");

    void verifyEmail(token)
      .then(() => {
        setState("verified");
        window.history.replaceState(null, "", "/verify-email?verified=1");
      })
      .catch((error: unknown) => {
        setState("error");
        window.history.replaceState(null, "", "/verify-email?verification=invalid");
        setErrorMessage(
          error instanceof RegistrationRequestError
            ? error.message
            : "Không thể xác minh email. Vui lòng thử lại.",
        );
      });
  }, [token]);

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResendMessage(null);

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setResendMessage("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    setIsResending(true);

    try {
      await resendVerification(normalizedEmail);
      setResendMessage(
        "Nếu tài khoản tồn tại và chưa xác minh, Pavex đã gửi một email mới.",
      );
    } catch (error) {
      setResendMessage(
        error instanceof RegistrationRequestError
          ? error.message
          : "Không thể gửi lại email. Vui lòng thử lại.",
      );
    } finally {
      setIsResending(false);
    }
  }

  if (state === "verifying") {
    return (
      <div role="status" className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/8 text-primary">
          <LoaderCircleIcon className="size-7 animate-spin" />
        </span>
        <h1 className="mt-6 font-heading text-3xl font-black tracking-[-0.035em]">
          Đang xác minh email
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Vui lòng giữ trang này mở trong giây lát.
        </p>
      </div>
    );
  }

  if (state === "verified") {
    return (
      <div className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700">
          <CircleCheckIcon className="size-8" />
        </span>
        <p className="mt-6 text-sm font-bold text-emerald-700">Xác minh thành công</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">
          Email đã được xác minh
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          Đăng nhập để tiếp tục bổ sung thông tin cá nhân và hoàn thiện tài
          khoản Pavex của bạn.
        </p>
        <Link
          href="/login?verified=1&returnTo=%2Fcomplete-profile"
          className={buttonVariants({
            size: "lg",
            className: "mt-7 h-12 rounded-xl px-5 font-bold",
          })}
        >
          Tiếp tục hoàn thiện hồ sơ
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </div>
    );
  }

  const hasVerificationError = state === "error";

  return (
    <div>
      <div className="text-center">
        <span
          className={
            hasVerificationError
              ? "mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive"
              : "mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/8 text-primary"
          }
        >
          {hasVerificationError ? (
            <AlertTriangleIcon className="size-7" />
          ) : (
            <MailCheckIcon className="size-7" />
          )}
        </span>
        <p className="mt-6 text-sm font-bold text-primary">
          {hasVerificationError ? "Cần gửi lại email" : "Còn một bước cuối"}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] sm:text-4xl">
          {hasVerificationError ? "Liên kết không còn hiệu lực" : "Kiểm tra email của bạn"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          {hasVerificationError
            ? errorMessage
            : `Pavex đã gửi liên kết xác minh có hiệu lực trong 24 giờ${initialEmail ? ` đến ${initialEmail}` : ""}.`}
        </p>
      </div>

      <form
        className="mt-8 rounded-2xl border bg-card p-4 shadow-sm sm:p-5"
        noValidate
        onSubmit={handleResend}
      >
        <Label htmlFor="verification-email">Gửi lại email xác minh</Label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <Input
            id="verification-email"
            name="email"
            type="email"
            autoCapitalize="none"
            autoComplete="email"
            spellCheck={false}
            value={email}
            disabled={isResending}
            placeholder="ban@example.com"
            className="h-12 rounded-xl px-3.5"
            onChange={(event) => {
              setEmail(event.target.value);
              setResendMessage(null);
            }}
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 rounded-xl px-4 font-bold"
            disabled={isResending}
          >
            {isResending ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <SendIcon />
            )}
            Gửi lại
          </Button>
        </div>
        {resendMessage ? (
          <p role="status" className="mt-3 text-xs leading-5 text-muted-foreground">
            {resendMessage}
          </p>
        ) : null}
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Đã xác minh rồi?{" "}
        <Link
          href="/login?returnTo=%2Fcomplete-profile"
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          Tiếp tục hoàn thiện hồ sơ
        </Link>
      </p>
    </div>
  );
}

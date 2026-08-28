"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Props = { mode: "login" | "register" };
type ApiError = { error?: { message?: string } };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const isLogin = mode === "login";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    const body = {
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    };
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json()) as ApiError;
      if (!response.ok) {
        setMessage(payload.error?.message ?? "Không thể hoàn tất yêu cầu.");
        return;
      }
      if (isLogin) {
        router.push("/account");
        router.refresh();
      } else {
        setMessage(
          "Tạo tài khoản thành công. Hãy kiểm tra email để xác minh tài khoản.",
        );
      }
    } catch {
      setMessage("Không thể kết nối hệ thống. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="auth-form" onSubmit={submit}>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          maxLength={255}
        />
      </label>
      <label>
        Mật khẩu
        <input
          name="password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          placeholder="Tối thiểu 8 ký tự"
          required
          minLength={isLogin ? 1 : 8}
          maxLength={128}
        />
      </label>
      <button className="auth-submit" disabled={pending}>
        {pending ? "Đang xử lý…" : isLogin ? "Đăng nhập" : "Tạo tài khoản"}
        <span>↗</span>
      </button>
      <p
        className={
          message?.startsWith("Tạo") ? "form-message success" : "form-message"
        }
        aria-live="polite"
      >
        {message}
      </p>
      <p className="auth-switch">
        {isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?"}{" "}
        <Link href={isLogin ? "/register" : "/login"}>
          {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
        </Link>
      </p>
    </form>
  );
}

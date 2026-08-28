import type { Metadata } from "next";
import Link from "next/link";

import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Quên mật khẩu",
  description: "Yêu cầu liên kết đặt lại mật khẩu Pavex Express.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-[29rem]">
      <div>
        <p className="text-sm font-bold text-primary">Khôi phục tài khoản</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] text-foreground sm:text-4xl">
          Quên mật khẩu?
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Nhập email đã đăng ký. Nếu tài khoản tồn tại, Pavex sẽ gửi cho
          bạn một liên kết đặt lại mật khẩu có hiệu lực trong 30 phút.
        </p>
      </div>

      <ForgotPasswordForm />

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Đã nhớ mật khẩu?{" "}
        <Link
          href="/login"
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          Quay lại đăng nhập
        </Link>
      </p>
    </div>
  );
}

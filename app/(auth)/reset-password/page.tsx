import type { Metadata } from "next";

import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu",
  description: "Tạo mật khẩu mới cho tài khoản Pavex Express.",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

function getResetToken(value: string | string[] | undefined) {
  const token = Array.isArray(value) ? value[0] : value;

  if (!token || token.length > 512) {
    return null;
  }

  return token;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return (
    <div className="w-full max-w-[30rem] py-2">
      <div>
        <p className="text-sm font-bold text-primary">Bảo vệ tài khoản</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] text-foreground sm:text-4xl">
          Tạo mật khẩu mới
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Mật khẩu mới sẽ thay thế mật khẩu hiện tại và đăng xuất các phiên
          đang hoạt động trước đó.
        </p>
      </div>

      <ResetPasswordForm token={getResetToken(token)} />
    </div>
  );
}

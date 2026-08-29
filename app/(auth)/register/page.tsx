import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { GoogleSignInSection } from "@/features/auth/components/google-sign-in";
import { getGoogleClientId } from "@/lib/auth/google-config";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Đăng ký",
  description: "Tạo tài khoản khách hàng Pavex Express.",
};

export default async function RegisterPage() {
  await connection();

  return (
    <div className="w-full max-w-[30rem] py-2">
      <div>
        <p className="text-sm font-bold text-primary">Bắt đầu cùng Pavex</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] text-foreground sm:text-4xl">
          Tạo tài khoản
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Đăng ký bằng email để bắt đầu sử dụng dịch vụ khách hàng Pavex.
        </p>
      </div>

      <GoogleSignInSection
        clientId={getGoogleClientId()}
        returnTo="/"
      />
      <RegisterForm />

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}

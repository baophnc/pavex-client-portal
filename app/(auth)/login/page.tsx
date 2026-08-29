import type { Metadata } from "next";
import Link from "next/link";

import { GoogleSignInSection } from "@/features/auth/components/google-sign-in";
import { getGoogleClientId } from "@/lib/auth/google-config";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Đăng nhập",
  description: "Đăng nhập vào tài khoản khách hàng Pavex Express.",
};

type LoginPageProps = {
  searchParams: Promise<{
    returnTo?: string | string[];
  }>;
};

function getSafeReturnTo(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (
    !candidate ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return "/";
  }

  return candidate;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { returnTo } = await searchParams;
  const safeReturnTo = getSafeReturnTo(returnTo);

  return (
    <div className="w-full max-w-[29rem]">
      <div>
        <p className="text-sm font-bold text-primary">Chào mừng trở lại</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] text-foreground sm:text-4xl">
          Đăng nhập tài khoản
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Sử dụng email hoặc tên đăng nhập đã đăng ký với Pavex.
        </p>
      </div>

      <GoogleSignInSection
        clientId={getGoogleClientId()}
        returnTo={safeReturnTo}
      />
      <LoginForm returnTo={safeReturnTo} />

      <p className="mt-7 text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{" "}
        <Link
          href="/register"
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>

      <p className="mt-8 text-center text-xs leading-5 text-muted-foreground/80">
        Bằng việc tiếp tục, bạn đồng ý với{" "}
        <Link
          href="/terms"
          className="underline underline-offset-4 hover:text-foreground"
        >
          điều khoản sử dụng
        </Link>{" "}
        và{" "}
        <Link
          href="/privacy"
          className="underline underline-offset-4 hover:text-foreground"
        >
          chính sách quyền riêng tư
        </Link>
        .
      </p>
    </div>
  );
}

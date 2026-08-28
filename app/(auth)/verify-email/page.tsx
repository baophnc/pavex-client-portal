import type { Metadata } from "next";

import { VerificationPanel } from "@/features/auth/components/email-verification";

export const metadata: Metadata = {
  title: "Xác minh email",
  description: "Xác minh địa chỉ email tài khoản Pavex Express.",
};

type VerifyEmailPageProps = {
  searchParams: Promise<{
    email?: string | string[];
    token?: string | string[];
    verified?: string | string[];
  }>;
};

function firstString(value: string | string[] | undefined, maxLength: number) {
  const candidate = Array.isArray(value) ? value[0] : value;

  return candidate && candidate.length <= maxLength ? candidate : undefined;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const params = await searchParams;

  return (
    <div className="w-full max-w-[30rem]">
      <VerificationPanel
        initialEmail={firstString(params.email, 320)}
        initiallyVerified={firstString(params.verified, 1) === "1"}
        token={firstString(params.token, 512)}
      />
    </div>
  );
}

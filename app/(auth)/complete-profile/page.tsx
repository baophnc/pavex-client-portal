import type { Metadata } from "next";

import { CompleteProfileForm } from "@/features/auth/components/complete-profile-form";

export const metadata: Metadata = {
  title: "Hoàn thiện hồ sơ",
  description: "Bổ sung thông tin hồ sơ khách hàng Pavex Express.",
};

type CompleteProfilePageProps = {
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
    candidate.includes("\\") ||
    candidate.startsWith("/complete-profile")
  ) {
    return "/";
  }

  return candidate;
}

export default async function CompleteProfilePage({
  searchParams,
}: CompleteProfilePageProps) {
  const { returnTo } = await searchParams;

  return (
    <div className="w-full max-w-[34rem] py-2">
      <div>
        <p className="text-sm font-bold text-primary">Bước cuối cùng</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] text-foreground sm:text-4xl">
          Hoàn thiện hồ sơ
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Cho Pavex biết thêm một chút về bạn để cá nhân hóa trải nghiệm và
          hỗ trợ giao nhận chính xác hơn.
        </p>
      </div>

      <CompleteProfileForm returnTo={getSafeReturnTo(returnTo)} />
    </div>
  );
}

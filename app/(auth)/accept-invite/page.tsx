import type { Metadata } from "next";

import { AcceptInviteForm } from "@/features/auth/components/accept-invite-form";

export const metadata: Metadata = {
  title: "Kích hoạt tài khoản",
  description: "Kích hoạt tài khoản Pavex được tạo từ lời mời.",
};

type AcceptInvitePageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

function getInvitationToken(value: string | string[] | undefined) {
  const token = Array.isArray(value) ? value[0] : value;

  if (!token || token.length > 512) {
    return null;
  }

  return token;
}

export default async function AcceptInvitePage({
  searchParams,
}: AcceptInvitePageProps) {
  const { token } = await searchParams;

  return (
    <div className="w-full max-w-[30rem] py-2">
      <div>
        <p className="text-sm font-bold text-primary">Lời mời từ Pavex</p>
        <h1 className="mt-2 font-heading text-3xl font-black tracking-[-0.035em] text-foreground sm:text-4xl">
          Kích hoạt tài khoản
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Tạo mật khẩu để hoàn tất kích hoạt tài khoản đã được Pavex chuẩn bị
          cho bạn.
        </p>
      </div>

      <AcceptInviteForm token={getInvitationToken(token)} />
    </div>
  );
}

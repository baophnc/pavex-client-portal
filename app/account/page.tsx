"use client";

import type { CurrentUser } from "@/lib/auth/contracts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error();
        const body = (await response.json()) as { user: CurrentUser };
        if (active) setUser(body.user);
      })
      .catch(() => {
        if (active) setError("Không thể tải thông tin tài khoản.");
      });
    return () => {
      active = false;
    };
  }, [router]);
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }
  return (
    <main className="account-shell">
      <header className="account-header">
        <Link className="brand" href="/">
          <span className="brand-mark">P</span>
          <span>PAVEX</span>
        </Link>
        <button onClick={signOut}>Đăng xuất</button>
      </header>
      <section className="account-content">
        <p className="eyebrow">
          <span /> Tài khoản của tôi
        </p>
        {error ? (
          <div className="account-state">{error}</div>
        ) : !user ? (
          <div className="account-state">
            Đang kết nối Kotlin Identity service…
          </div>
        ) : (
          <>
            <h1>
              Xin chào,
              <br />
              <em>
                {user.displayName || user.firstName || user.email.split("@")[0]}
              </em>
            </h1>
            <div className="profile-grid">
              <article>
                <span>Email</span>
                <strong>{user.email}</strong>
                <small>
                  {user.emailVerified ? "Đã xác minh" : "Chưa xác minh"}
                </small>
              </article>
              <article>
                <span>Trạng thái</span>
                <strong>{user.status}</strong>
                <small>{user.profileStatus}</small>
              </article>
              <article>
                <span>Vai trò</span>
                <strong>{user.roles.join(", ") || "Customer"}</strong>
                <small>{user.permissions.length} quyền được cấp</small>
              </article>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

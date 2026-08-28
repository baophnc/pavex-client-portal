import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <div className="auth-card">
      <p className="auth-kicker">Chào mừng trở lại</p>
      <h2>Đăng nhập</h2>
      <p className="auth-intro">Tiếp tục quản lý tài khoản Pavex của bạn.</p>
      <AuthForm mode="login" />
    </div>
  );
}

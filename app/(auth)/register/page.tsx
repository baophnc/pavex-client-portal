import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <div className="auth-card">
      <p className="auth-kicker">Bắt đầu với Pavex</p>
      <h2>Tạo tài khoản</h2>
      <p className="auth-intro">Một tài khoản cho mọi hành trình giao nhận.</p>
      <AuthForm mode="register" />
    </div>
  );
}

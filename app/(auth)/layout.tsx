import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="auth-shell">
      <section className="auth-brand-panel">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">P</span>
          <span>PAVEX</span>
        </Link>
        <div>
          <p className="eyebrow">
            <span /> Cổng khách hàng
          </p>
          <h1>
            Mọi hành trình
            <br />
            <em>trong tầm tay.</em>
          </h1>
        </div>
        <p className="auth-caption">SECURE · CONNECTED · ALWAYS MOVING</p>
      </section>
      <section className="auth-content">{children}</section>
    </main>
  );
}

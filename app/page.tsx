import Link from "next/link";

const services = [
  {
    number: "01",
    title: "Giao hàng nội địa",
    text: "Theo dõi hành trình rõ ràng từ lúc nhận hàng đến khi giao thành công.",
  },
  {
    number: "02",
    title: "Quản lý tập trung",
    text: "Đơn hàng, tài khoản và thông báo nằm trong một không gian làm việc thống nhất.",
  },
  {
    number: "03",
    title: "Kết nối linh hoạt",
    text: "Kiến trúc mới kết nối trực tiếp với hệ thống Kotlin microservice qua API Gateway.",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Pavex trang chủ">
          <span className="brand-mark">P</span>
          <span>PAVEX</span>
        </Link>
        <nav aria-label="Điều hướng chính">
          <a href="#services">Dịch vụ</a>
          <a href="#platform">Nền tảng</a>
          <Link href="/login">Đăng nhập</Link>
          <Link className="nav-cta" href="/register">
            Bắt đầu
          </Link>
        </nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> Nền tảng vận chuyển thế hệ mới
          </p>
          <h1>
            Chuyển động
            <br />
            nhanh. Vận hành
            <br />
            <em>thông minh.</em>
          </h1>
          <p className="hero-lead">
            Pavex kết nối mọi điểm giao nhận trong một trải nghiệm gọn, minh
            bạch và đáng tin cậy.
          </p>
          <div className="hero-actions">
            <Link className="button primary" href="/register">
              Tạo tài khoản <span>↗</span>
            </Link>
            <Link className="button secondary" href="/login">
              Đăng nhập
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="route-card">
            <div className="route-top">
              <span>HÀNH TRÌNH</span>
              <b>ĐANG GIAO</b>
            </div>
            <div className="route-line">
              <i className="active" />
              <span />
              <i />
            </div>
            <div className="route-labels">
              <span>TP. HỒ CHÍ MINH</span>
              <span>HÀ NỘI</span>
            </div>
            <strong>01 ngày 08 giờ</strong>
            <small>Dự kiến đến nơi</small>
          </div>
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <p className="vertical-word">MOVE FORWARD</p>
        </div>
      </section>
      <section
        className="metrics"
        id="platform"
        aria-label="Thông tin hệ thống"
      >
        <div>
          <strong>63</strong>
          <span>Tỉnh thành phủ sóng</span>
        </div>
        <div>
          <strong>24/7</strong>
          <span>Theo dõi hành trình</span>
        </div>
        <div>
          <strong>01</strong>
          <span>Cổng kết nối duy nhất</span>
        </div>
        <div className="metric-note">
          Được thiết kế lại trên nền tảng microservice Kotlin.
        </div>
      </section>
      <section className="services" id="services">
        <div className="section-heading">
          <p>Khả năng cốt lõi</p>
          <h2>
            Một nền tảng.
            <br />
            Mọi hành trình.
          </h2>
        </div>
        <div className="service-grid">
          {services.map((service) => (
            <article key={service.number}>
              <span>{service.number}</span>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </article>
          ))}
        </div>
      </section>
      <footer>
        <span>© 2026 PAVEX EXPRESS</span>
        <span>MOVE FORWARD, TOGETHER.</span>
      </footer>
    </main>
  );
}

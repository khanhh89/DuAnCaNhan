import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FileCheck2,
  Image as ImageIcon,
  Kanban,
  Package,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Ticket,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useToast } from "../../context/ToastContext";

const FEATURES = [
  {
    icon: Camera,
    title: "Tiếp nhận & Bằng chứng ngoại quan",
    description:
      "Chụp ảnh tình trạng máy, đánh dấu điểm trầy xước trực quan và quét mã IMEI/Serial tự động ngay tại quầy.",
  },
  {
    icon: Kanban,
    title: "Điều phối Kanban & Cảnh báo SLA",
    description:
      "Theo dõi tiến độ sửa chữa theo thời gian thực trên bảng Kanban và tự động cảnh báo khi phiếu sắp quá hạn SLA.",
  },
  {
    icon: FileCheck2,
    title: "Cổng khách hàng & Duyệt báo giá",
    description:
      "Khách hàng chủ động xem tiến độ sửa chữa, hình ảnh kiểm tra và xác nhận đồng ý báo giá trực tuyến minh bạch.",
  },
  {
    icon: Package,
    title: "Kho linh kiện & Bảo hành điện tử",
    description:
      "Quản lý tồn kho linh kiện theo từng dòng máy, tự động trừ kho khi xuất sửa chữa và tra cứu hạn bảo hành điện tử.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: 1,
    title: "Tiếp nhận & Chụp ảnh",
    description:
      "Ghi nhận thông tin khách hàng, chụp ảnh ngoại quan và in biên nhận có mã QR tra cứu.",
    isLast: false,
  },
  {
    step: 2,
    title: "Kiểm tra & Báo giá",
    description:
      "Kỹ thuật viên chẩn đoán lỗi, đề xuất linh kiện thay thế và gửi báo giá để khách hàng duyệt.",
    isLast: false,
  },
  {
    step: 3,
    title: "Sửa chữa & QA",
    description:
      "Thực hiện sửa chữa theo đúng SLA, kiểm tra chất lượng (QA) đầy đủ chức năng trước khi xuất.",
    isLast: false,
  },
  {
    step: 4,
    title: "Bàn giao & Bảo hành",
    description:
      "Khách hàng nghiệm thu thiết bị, thanh toán và kích hoạt phiếu bảo hành điện tử tự động.",
    isLast: true,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [ticketCode, setTicketCode] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");

  function handleQuickLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = ticketCode.trim().toUpperCase();
    const last4 = phoneLast4.trim();

    if (!code) {
      toast.warning("Thiếu mã phiếu", "Vui lòng nhập mã phiếu sửa chữa trên biên nhận.");
      return;
    }

    if (!/^\d{4}$/.test(last4)) {
      toast.warning("Số điện thoại chưa hợp lệ", "Vui lòng nhập đúng 4 số cuối số điện thoại.");
      return;
    }

    navigate(`/tra-cuu?code=${encodeURIComponent(code)}&phone=${encodeURIComponent(last4)}`);
  }

  return (
    <div className="sd-landing">
      {/* HEADER */}
      <header className="sd-navbar">
        <div className="sd-container sd-navbar-inner">
          <Link to="/" className="sd-brand">
            <span className="sd-brand-icon">
              <Wrench size={18} />
            </span>
            <span className="sd-brand-name">ServiceDesk</span>
          </Link>

          <nav className="sd-nav-links" aria-label="Điều hướng chính">
            <a href="#trang-chu" className="sd-nav-link active">
              Trang chủ
            </a>
            <a href="#tinh-nang" className="sd-nav-link">
              Tính năng
            </a>
            <a href="#quy-trinh" className="sd-nav-link">
              Quy trình
            </a>
            <Link to="/tra-cuu" className="sd-nav-link">
              Tra cứu phiếu
            </Link>
          </nav>

          <Link to="/login" className="sd-btn sd-btn-primary">
            Đăng nhập
          </Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="trang-chu" className="sd-hero">
        <div className="sd-container sd-hero-grid">
          {/* Left Column */}
          <div className="sd-hero-content">
            <div className="sd-pill-badge">
              <span className="sd-status-dot" />
              Nền tảng vận hành trung tâm kỹ thuật &amp; bảo hành
            </div>

            <h1 className="sd-hero-title">
              Quản lý sửa chữa minh bạch, chuẩn hóa quy trình từ tiếp nhận đến bàn giao
            </h1>

            <p className="sd-hero-subtitle">
              ServiceDesk giúp kết nối kỹ thuật viên, điều phối viên và khách hàng theo thời gian thực.
              Kiểm soát chặt chẽ tiến độ SLA, bằng chứng ngoại quan và lịch sử bảo hành trên một hệ thống duy nhất.
            </p>

            <div className="sd-hero-actions">
              <Link to="/login" className="sd-btn sd-btn-primary sd-btn-lg">
                Đăng nhập hệ thống
                <ArrowRight size={17} />
              </Link>
              <Link to="/tra-cuu" className="sd-btn sd-btn-outline sd-btn-lg">
                <Search size={17} />
                Tra cứu phiếu sửa chữa
              </Link>
            </div>

            <div className="sd-hero-highlights">
              <span>
                <Clock size={15} />
                Theo dõi SLA thời gian thực
              </span>
              <span>
                <ImageIcon size={15} />
                Lưu trữ ảnh ngoại quan
              </span>
              <span>
                <UserCheck size={15} />
                Tra cứu không cần đăng nhập
              </span>
            </div>
          </div>

          {/* Right Column: Live Ticket Card */}
          <div className="sd-ticket-card" aria-label="Mô phỏng phiếu sửa chữa thời gian thực">
            <div className="sd-ticket-header">
              <div className="sd-device-info">
                <div className="sd-device-icon">
                  <Smartphone size={20} />
                </div>
                <div>
                  <div className="sd-ticket-code-row">
                    <strong>SRV-261211-0024</strong>
                    <span className="sd-tag-blue">Đang sửa chữa</span>
                  </div>
                  <p className="sd-device-sub">iPhone 14 Pro • 256GB Tím • IMEI: ...8942</p>
                </div>
              </div>

              <span className="sd-sla-pill">
                <Clock size={13} />
                Đúng hạn SLA 94.6%
              </span>
            </div>

            <div className="sd-ticket-meta-box">
              <div>
                <span className="sd-meta-label">Khách hàng</span>
                <strong className="sd-meta-value">Nguyễn Minh Tuấn</strong>
              </div>
              <div>
                <span className="sd-meta-label">Kỹ thuật viên phụ trách</span>
                <strong className="sd-meta-value">Trần Quốc Bảo (KTV-08)</strong>
              </div>
              <div>
                <span className="sd-meta-label">Hạng mục xử lý</span>
                <strong className="sd-meta-value">Thay cụm màn hình OLED zin</strong>
              </div>
              <div>
                <span className="sd-meta-label">Dự kiến bàn giao</span>
                <strong className="sd-meta-value sd-text-teal">16:30 hôm nay</strong>
              </div>
            </div>

            <div className="sd-ticket-progress">
              <div className="sd-progress-head">
                <span>Tiến độ xử lý phiếu</span>
                <strong>Bước 3 / 4</strong>
              </div>

              <div className="sd-progress-bars" role="progressbar" aria-valuenow={3} aria-valuemin={1} aria-valuemax={4}>
                <span className="active" />
                <span className="active" />
                <span className="active" />
                <span />
              </div>

              <div className="sd-progress-labels">
                <span>1. Tiếp nhận</span>
                <span>2. Báo giá</span>
                <strong className="sd-text-teal">3. Sửa chữa</strong>
                <span>4. Bàn giao</span>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK LOOKUP DARK BANNER */}
        <div className="sd-container">
          <div className="sd-lookup-banner">
            <div className="sd-lookup-text">
              <span className="sd-lookup-eyebrow">
                <Search size={13} />
                CỔNG TRA CỨU KHÁCH HÀNG
              </span>
              <h2>Kiểm tra tiến độ sửa chữa nhanh</h2>
              <p>
                Nhập mã phiếu trên biên nhận và 4 số cuối số điện thoại để xem trạng thái thiết bị mà không cần đăng nhập.
              </p>
            </div>

            <form className="sd-lookup-form" onSubmit={handleQuickLookup} noValidate>
              <div className="sd-lookup-input-group">
                <Ticket size={16} />
                <input
                  type="text"
                  placeholder="Mã phiếu (VD: SRV-261211-0024)"
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  aria-label="Mã phiếu sửa chữa"
                />
              </div>

              <div className="sd-lookup-divider" />

              <div className="sd-lookup-input-group sd-lookup-phone">
                <Phone size={15} />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="4 số cuối SĐT"
                  value={phoneLast4}
                  onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ""))}
                  aria-label="4 số cuối số điện thoại"
                />
              </div>

              <button type="submit" className="sd-btn sd-btn-primary">
                Tra cứu ngay
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="tinh-nang" className="sd-section sd-section-white">
        <div className="sd-container">
          <div className="sd-section-head">
            <span className="sd-eyebrow">TÍNH NĂNG CỐT LÕI</span>
            <h2>Tối ưu toàn diện cho trung tâm kỹ thuật hiện đại</h2>
            <p>
              Mọi công cụ cần thiết để giảm sai sót tiếp nhận, tăng tốc độ xử lý và nâng cao sự hài lòng của khách hàng.
            </p>
          </div>

          <div className="sd-grid-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="sd-feature-card">
                  <div className="sd-feature-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* WORKFLOW SECTION */}
      <section id="quy-trinh" className="sd-section sd-section-muted">
        <div className="sd-container">
          <div className="sd-section-head sd-text-center">
            <span className="sd-eyebrow">QUY TRÌNH CHUẨN HÓA</span>
            <h2>4 bước vận hành khép kín, rõ ràng trách nhiệm</h2>
          </div>

          <div className="sd-grid-4">
            {WORKFLOW_STEPS.map((item) => (
              <article key={item.step} className="sd-step-card">
                <div className="sd-step-top">
                  <span className="sd-step-badge">{item.step}</span>
                  {item.isLast ? (
                    <CheckCircle2 size={18} className="sd-step-done-icon" />
                  ) : (
                    <ArrowRight size={17} className="sd-step-arrow" />
                  )}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="sd-footer">
        <div className="sd-container sd-footer-inner">
          <p>© {new Date().getFullYear()} ServiceDesk Kỹ thuật. Bảo lưu mọi quyền.</p>
          <div className="sd-footer-links">
            <a href="#dieu-khoan">Điều khoản sử dụng</a>
            <a href="#bao-mat">Chính sách bảo mật</a>
            <Link to="/tra-cuu">Hỗ trợ kỹ thuật</Link>
            <Link to="/login">Liên hệ</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
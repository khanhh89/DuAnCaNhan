import { ArrowRight, BadgeCheck, ClipboardCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return <main className="landing-page">
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><Sparkles size={14} /> NỀN TẢNG DỊCH VỤ THẾ HỆ MỚI</span>
        <h1>Mọi hành trình sửa chữa, <span>minh bạch trong tầm tay.</span></h1>
        <p>RepairHub kết nối tiếp nhận, kỹ thuật, kho linh kiện và chăm sóc khách hàng trên một nền tảng thống nhất cho chuỗi trung tâm bảo hành.</p>
        <div className="hero-actions"><Link className="button button-primary" to="/tra-cuu">Tra cứu phiếu sửa chữa <ArrowRight size={17} /></Link><Link className="button button-outline" to="/login">Dành cho nhân viên</Link></div>
        <div className="trust-row"><span><ShieldCheck size={17} /> Bằng chứng số an toàn</span><span><BadgeCheck size={17} /> Theo dõi SLA tức thì</span></div>
      </div>
      <div className="hero-visual"><div className="visual-glow" /><div className="dashboard-preview"><div className="preview-top"><span className="brand-mark"><ClipboardCheck size={17} /></span><span>repairhub / overview</span><span className="preview-live">LIVE</span></div><div className="preview-title">Tổng quan vận hành <span>↗</span></div><div className="preview-metrics"><div><small>Phiếu đang xử lý</small><strong>128</strong><em>+12.8%</em></div><div><small>Đúng hạn SLA</small><strong>94.6%</strong><em>+3.2%</em></div></div><div className="preview-bars"><span style={{ height: "40%" }} /><span style={{ height: "55%" }} /><span style={{ height: "46%" }} /><span style={{ height: "78%" }} /><span style={{ height: "62%" }} /><span style={{ height: "90%" }} /><span style={{ height: "70%" }} /><span style={{ height: "100%" }} /></div><div className="preview-ticket"><span className="ticket-icon">✦</span><div><b>iPhone 14 Pro</b><small>SRV-261211-0024 · đang sửa</small></div><span className="preview-pill">Còn 22p</span></div></div></div>
    </section>
    <section className="feature-strip"><div><span className="feature-icon blue-bg"><ClipboardCheck size={20} /></span><strong>Quy trình xuyên suốt</strong><p>F01–F20 trên một dòng chảy nghiệp vụ.</p></div><div><span className="feature-icon green-bg"><ShieldCheck size={20} /></span><strong>Bằng chứng đáng tin cậy</strong><p>Ảnh, chữ ký số và Device Journey.</p></div><div><span className="feature-icon purple-bg"><Sparkles size={20} /></span><strong>Vận hành thông minh</strong><p>AI OCR, cảnh báo SLA và dashboard.</p></div></section>
  </main>;
}

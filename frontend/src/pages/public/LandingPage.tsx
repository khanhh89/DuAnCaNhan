import { ArrowRight, BadgeCheck, ClipboardCheck, Search, ShieldCheck, Sparkles, Wrench } from "lucide-react";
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
      <div className="hero-visual">
        <div className="visual-glow" />
        <div className="workflow-preview">
          <div className="workflow-preview-top">
            <span className="brand-mark"><ClipboardCheck size={17} /></span>
            <span>repairhub / workflow</span>
            <span className="workflow-badge">QUY TRÌNH</span>
          </div>
          <h2 className="workflow-preview-title">Quy trình dịch vụ</h2>
          <p className="workflow-preview-description">Theo dõi hành trình sửa chữa trên một nền tảng thống nhất.</p>
          <div className="workflow-stages">
            <div className="workflow-stage">
              <span className="workflow-stage-icon blue-bg"><ClipboardCheck size={17} /></span>
              <span><b>Tiếp nhận</b><small>Ghi nhận yêu cầu</small></span>
            </div>
            <div className="workflow-stage">
              <span className="workflow-stage-icon purple-bg"><Search size={17} /></span>
              <span><b>Chẩn đoán</b><small>Kiểm tra thiết bị</small></span>
            </div>
            <div className="workflow-stage">
              <span className="workflow-stage-icon green-bg"><Wrench size={17} /></span>
              <span><b>Sửa chữa</b><small>Cập nhật tiến độ</small></span>
            </div>
            <div className="workflow-stage">
              <span className="workflow-stage-icon blue-bg"><BadgeCheck size={17} /></span>
              <span><b>Bàn giao</b><small>Hoàn tất dịch vụ</small></span>
            </div>
          </div>
          <div className="workflow-caption"><ShieldCheck size={15} /> Trạng thái và bằng chứng được quản lý xuyên suốt</div>
        </div>
      </div>
    </section>
    <section className="feature-strip"><div><span className="feature-icon blue-bg"><ClipboardCheck size={20} /></span><strong>Quy trình xuyên suốt</strong><p>F01–F20 trên một dòng chảy nghiệp vụ.</p></div><div><span className="feature-icon green-bg"><ShieldCheck size={20} /></span><strong>Bằng chứng đáng tin cậy</strong><p>Ảnh, chữ ký số và Device Journey.</p></div><div><span className="feature-icon purple-bg"><Sparkles size={20} /></span><strong>Vận hành thông minh</strong><p>AI OCR, cảnh báo SLA và dashboard.</p></div></section>
  </main>;
}

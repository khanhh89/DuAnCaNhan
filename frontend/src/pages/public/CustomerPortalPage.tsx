import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Loader2,
  Phone,
  QrCode,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
  User,
  Wrench,
  X,
} from "lucide-react";
import {
  lookupPortalTicket,
  submitQuoteDecision,
  type PortalTicketDetail,
} from "../../api/portal";
import { useToast } from "../../context/ToastContext";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

export default function CustomerPortalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const [codeInput, setCodeInput] = useState(searchParams.get("code") ?? "");
  const [phoneInput, setPhoneInput] = useState(searchParams.get("phone") ?? "");
  const [ticket, setTicket] = useState<PortalTicketDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittingDecision, setSubmittingDecision] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const fetchTicket = useCallback(
    async (code: string, phone: string, silentSuccess = false) => {
      setLoading(true);
      setHasSearched(true);
      try {
        const data = await lookupPortalTicket(code, phone);
        setTicket(data);
        if (!silentSuccess) {
          toast.success("Tra cứu thành công", `Đã tải thông tin phiếu ${data.code}.`);
        }
      } catch (cause) {
        setTicket(null);
        const message =
          cause instanceof Error && cause.message
            ? cause.message
            : "Không tìm thấy phiếu sửa chữa phù hợp với thông tin đã nhập.";
        toast.error("Tra cứu thất bại", message);
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  // Tự động tra cứu nếu người dùng đi từ thanh tra cứu nhanh ở Trang chủ (?code=...&phone=...)
  useEffect(() => {
    const qCode = searchParams.get("code")?.trim().toUpperCase() ?? "";
    const qPhone = searchParams.get("phone")?.trim() ?? "";
    if (qCode && /^\d{4}$/.test(qPhone)) {
      setCodeInput(qCode);
      setPhoneInput(qPhone);
      void fetchTicket(qCode, qPhone, true);
    }
  }, [searchParams, fetchTicket]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = codeInput.trim().toUpperCase();
    const phone = phoneInput.trim();

    if (!code) {
      toast.warning("Thiếu mã phiếu", "Vui lòng nhập mã phiếu sửa chữa trên biên nhận.");
      return;
    }
    if (!/^\d{4}$/.test(phone)) {
      toast.warning("Số điện thoại chưa hợp lệ", "Vui lòng nhập đúng 4 số cuối số điện thoại.");
      return;
    }

    setSearchParams({ code, phone });
    await fetchTicket(code, phone);
  }

  async function handleQuoteDecision(decision: "APPROVED" | "REJECTED") {
    if (!ticket) return;
    setSubmittingDecision(true);
    try {
      const updated = await submitQuoteDecision(ticket.code, ticket.phoneLast4, decision);
      setTicket(updated);
      if (decision === "APPROVED") {
        toast.success(
          "Đã xác nhận báo giá",
          "Kỹ thuật viên đã nhận thông báo và bắt đầu sửa chữa thiết bị.",
        );
      } else {
        toast.info(
          "Đã gửi phản hồi từ chối",
          "Điều phối viên sẽ liên hệ lại qua số điện thoại của bạn trong ít phút.",
        );
      }
    } catch (cause) {
      toast.error(
        "Thao tác thất bại",
        cause instanceof Error && cause.message
          ? cause.message
          : "Không thể cập nhật phản hồi báo giá lúc này.",
      );
    } finally {
      setSubmittingDecision(false);
    }
  }

  const totalQuote = ticket
    ? ticket.quoteItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)
    : 0;

  return (
    <div className="sd-portal">
      {/* TOP NAVBAR */}
      <header className="sd-navbar">
        <div className="sd-container sd-navbar-inner">
          <Link to="/" className="sd-brand">
            <span className="sd-brand-icon">
              <Wrench size={18} />
            </span>
            <span className="sd-brand-name">ServiceDesk</span>
          </Link>

          <div className="sd-portal-nav-right">
            <Link to="/" className="sd-nav-link sd-back-link">
              <ArrowLeft size={15} />
              Về trang chủ
            </Link>
          </div>
        </div>
      </header>

      {/* DARK SEARCH HERO */}
      <section className="sd-portal-hero">
        <div className="sd-container">
          <div className="sd-portal-hero-inner">
            <div>
              <span className="sd-lookup-eyebrow">
                <ShieldCheck size={14} />
                CỔNG TRA CỨU &amp; DUYỆT BÁO GIÁ TRỰC TUYẾN
              </span>
              <h1>Theo dõi tiến độ thiết bị theo thời gian thực</h1>
              <p>
                Nhập mã phiếu trên biên nhận và 4 số cuối số điện thoại để xem ảnh ngoại quan,
                duyệt báo giá linh kiện và tra cứu bảo hành điện tử.
              </p>
            </div>

            <form className="sd-lookup-form" onSubmit={(e) => void handleSearch(e)} noValidate>
              <div className="sd-lookup-input-group">
                <Ticket size={16} />
                <input
                  type="text"
                  placeholder="Mã phiếu (VD: SRV-261211-0024)"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  disabled={loading}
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
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ""))}
                  disabled={loading}
                />
              </div>

              <button type="submit" className="sd-btn sd-btn-primary" disabled={loading}>
                {loading ? <Loader2 size={15} className="sd-spin" /> : <Search size={15} />}
                {loading ? "Đang tìm..." : "Tra cứu"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="sd-portal-main">
        <div className="sd-container">
          {loading ? (
            <div className="sd-empty-card">
              <div className="sd-empty-icon">
                <Loader2 size={28} className="sd-spin" />
              </div>
              <h2>Đang tải thông tin phiếu sửa chữa...</h2>
              <p>Hệ thống đang đồng bộ tiến độ xử lý và báo giá mới nhất từ trung tâm kỹ thuật.</p>
            </div>
          ) : !ticket ? (
            <div className="sd-empty-card">
              <div className="sd-empty-icon">
                <Search size={26} />
              </div>
              <h2>
                {hasSearched
                  ? "Không tìm thấy thông tin phiếu sửa chữa"
                  : "Nhập thông tin để bắt đầu tra cứu"}
              </h2>
              <p>
                {hasSearched ? (
                  <>
                    Vui lòng đối chiếu lại <strong>Mã phiếu</strong> in trên biên nhận và{" "}
                    <strong>4 số cuối số điện thoại</strong> đăng ký tại quầy tiếp nhận.
                  </>
                ) : (
                  <>
                    Vui lòng nhập <strong>Mã phiếu sửa chữa</strong> và{" "}
                    <strong>4 số cuối số điện thoại</strong> ở thanh tìm kiếm phía trên.
                  </>
                )}
              </p>
            </div>
          ) : (
            <div className="sd-portal-grid">
              {/* LEFT COLUMN */}
              <div className="sd-portal-col">
                <section className="sd-card">
                  <div className="sd-ticket-header">
                    <div className="sd-device-info">
                      <div className="sd-device-icon">
                        <Smartphone size={20} />
                      </div>
                      <div>
                        <div className="sd-ticket-code-row">
                          <strong>{ticket.code}</strong>
                          <button
                            type="button"
                            className="sd-copy-btn"
                            title="Sao chép mã phiếu"
                            onClick={() => {
                              void navigator.clipboard?.writeText(ticket.code);
                              toast.info("Đã sao chép", `Đã sao chép mã phiếu ${ticket.code}`);
                            }}
                          >
                            <Copy size={13} />
                          </button>
                          <span
                            className={`sd-status-badge ${
                              ticket.status === "COMPLETED" ? "badge-emerald" : "badge-blue"
                            }`}
                          >
                            {ticket.status === "QUOTING" && "Chờ duyệt báo giá"}
                            {ticket.status === "REPAIRING" && "Đang sửa chữa"}
                            {ticket.status === "COMPLETED" && "Đã hoàn tất"}
                            {ticket.status === "RECEIVED" && "Đã tiếp nhận"}
                            {ticket.status === "CANCELLED" && "Đã hủy"}
                          </span>
                        </div>
                        <p className="sd-device-sub">
                          {ticket.deviceModel} • {ticket.deviceSpec} • IMEI/SN: {ticket.imeiMasked}
                        </p>
                      </div>
                    </div>

                    {ticket.slaText && (
                      <span className="sd-sla-pill">
                        <Clock size={13} />
                        {ticket.slaText}
                      </span>
                    )}
                  </div>

                  <div className="sd-ticket-meta-box">
                    <div>
                      <span className="sd-meta-label">Khách hàng</span>
                      <strong className="sd-meta-value">{ticket.customerName}</strong>
                    </div>
                    <div>
                      <span className="sd-meta-label">Kỹ thuật viên phụ trách</span>
                      <strong className="sd-meta-value">
                        {ticket.technicianName || "Đang điều phối"}
                      </strong>
                    </div>
                    <div>
                      <span className="sd-meta-label">Tình trạng tiếp nhận</span>
                      <strong className="sd-meta-value">{ticket.issueSummary}</strong>
                    </div>
                    <div>
                      <span className="sd-meta-label">Dự kiến bàn giao</span>
                      <strong className="sd-meta-value sd-text-teal">
                        {ticket.estimatedHandover}
                      </strong>
                    </div>
                  </div>

                  {/* Stepper */}
                  <div className="sd-ticket-progress">
                    <div className="sd-progress-head">
                      <span>Tiến độ xử lý phiếu</span>
                      <strong>Bước {ticket.stepIndex} / 4</strong>
                    </div>

                    <div className="sd-progress-bars">
                      {[1, 2, 3, 4].map((step) => (
                        <span key={step} className={step <= ticket.stepIndex ? "active" : ""} />
                      ))}
                    </div>

                    <div className="sd-progress-labels">
                      <span className={ticket.stepIndex >= 1 ? "sd-text-teal" : ""}>
                        1. Tiếp nhận
                      </span>
                      <span className={ticket.stepIndex >= 2 ? "sd-text-teal" : ""}>
                        2. Báo giá
                      </span>
                      <span className={ticket.stepIndex >= 3 ? "sd-text-teal" : ""}>
                        3. Sửa chữa
                      </span>
                      <span className={ticket.stepIndex >= 4 ? "sd-text-teal" : ""}>
                        4. Bàn giao
                      </span>
                    </div>
                  </div>
                </section>

                {/* Timeline Card */}
                {ticket.timeline.length > 0 && (
                  <section className="sd-card">
                    <div className="sd-card-title-row">
                      <Clock size={18} className="sd-text-teal" />
                      <h2>Nhật ký xử lý chi tiết</h2>
                    </div>

                    <div className="sd-timeline">
                      {ticket.timeline.map((ev, index) => (
                        <div key={index} className={`sd-timeline-item ${ev.done ? "done" : ""}`}>
                          <div className="sd-timeline-dot">
                            {ev.done ? <Check size={12} /> : <span />}
                          </div>
                          <div className="sd-timeline-content">
                            <div className="sd-timeline-top">
                              <strong>{ev.title}</strong>
                              <span>{ev.time}</span>
                            </div>
                            <p>{ev.detail}</p>
                            <small>
                              <User size={12} /> {ev.actor}
                            </small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Intake Notes */}
                {ticket.intakeNotes.length > 0 && (
                  <section className="sd-card">
                    <div className="sd-card-title-row">
                      <Camera size={18} className="sd-text-teal" />
                      <h2>Biên bản kiểm tra ngoại quan lúc tiếp nhận</h2>
                    </div>
                    <ul className="sd-checklist">
                      {ticket.intakeNotes.map((note, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={15} />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {/* RIGHT COLUMN */}
              <div className="sd-portal-col">
                <section className="sd-card">
                  <div className="sd-card-head-between">
                    <div className="sd-card-title-row">
                      <FileText size={18} className="sd-text-teal" />
                      <h2>Chi tiết báo giá sửa chữa</h2>
                    </div>

                    {ticket.quoteStatus === "APPROVED" && (
                      <span className="sd-status-badge badge-emerald">Đã duyệt</span>
                    )}
                    {ticket.quoteStatus === "PENDING" && (
                      <span className="sd-status-badge badge-amber">Chờ khách duyệt</span>
                    )}
                    {ticket.quoteStatus === "REJECTED" && (
                      <span className="sd-status-badge badge-red">Đã từ chối</span>
                    )}
                  </div>

                  {ticket.quoteItems.length === 0 ? (
                    <p className="sd-muted-text">
                      Kỹ thuật viên đang kiểm tra thiết bị và sẽ cập nhật bảng báo giá sớm nhất.
                    </p>
                  ) : (
                    <>
                      <div className="sd-quote-list">
                        {ticket.quoteItems.map((item) => (
                          <div key={item.id} className="sd-quote-row">
                            <div>
                              <strong>{item.name}</strong>
                              <span>
                                SL: {item.qty} • Bảo hành {item.warrantyMonths} tháng
                              </span>
                            </div>
                            <strong className="sd-quote-price">
                              {formatCurrency(item.qty * item.unitPrice)}
                            </strong>
                          </div>
                        ))}
                      </div>

                      <div className="sd-quote-total">
                        <span>Tổng chi phí dự kiến (Đã gồm VAT)</span>
                        <strong>{formatCurrency(totalQuote)}</strong>
                      </div>
                    </>
                  )}

                  {ticket.quoteStatus === "PENDING" && ticket.quoteItems.length > 0 && (
                    <div className="sd-quote-actions">
                      <button
                        type="button"
                        className="sd-btn sd-btn-primary sd-btn-full"
                        disabled={submittingDecision}
                        onClick={() => void handleQuoteDecision("APPROVED")}
                      >
                        <CheckCircle2 size={16} />
                        {submittingDecision
                          ? "Đang gửi xác nhận..."
                          : "Đồng ý báo giá & Tiến hành sửa"}
                      </button>
                      <button
                        type="button"
                        className="sd-btn sd-btn-outline sd-btn-full"
                        disabled={submittingDecision}
                        onClick={() => void handleQuoteDecision("REJECTED")}
                      >
                        Từ chối / Yêu cầu tư vấn thêm
                      </button>
                    </div>
                  )}

                  {ticket.quoteStatus === "APPROVED" &&
                    ticket.paymentStatus === "UNPAID" &&
                    totalQuote > 0 && (
                      <div className="sd-quote-actions">
                        <button
                          type="button"
                          className="sd-btn sd-btn-primary sd-btn-full"
                          onClick={() => setShowQrModal(true)}
                        >
                          <QrCode size={16} />
                          Thanh toán trực tuyến qua VietQR
                        </button>
                      </div>
                    )}
                </section>

                {/* Payment & E-Warranty Card */}
                <section className="sd-card sd-warranty-card">
                  <div className="sd-card-title-row">
                    <BadgeCheck size={18} className="sd-text-teal" />
                    <h2>Thanh toán &amp; Bảo hành điện tử</h2>
                  </div>

                  <div className="sd-warranty-box">
                    <div className="sd-warranty-row">
                      <span>Trạng thái thanh toán</span>
                      <strong
                        className={
                          ticket.paymentStatus === "PAID" ? "sd-text-teal" : "sd-text-amber"
                        }
                      >
                        {ticket.paymentStatus === "PAID"
                          ? "Đã thanh toán đủ"
                          : "Thanh toán khi nghiệm thu"}
                      </strong>
                    </div>

                    <div className="sd-warranty-row">
                      <span>Hiệu lực bảo hành điện tử</span>
                      <strong>
                        {ticket.warrantyUntil
                          ? `Đến ngày ${ticket.warrantyUntil}`
                          : "Kích hoạt sau bàn giao"}
                      </strong>
                    </div>
                  </div>

                  <p className="sd-warranty-note">
                    <Sparkles size={14} />
                    Phiếu bảo hành điện tử gắn liền với số IMEI/Serial thiết bị, không cần giữ giấy.
                  </p>
                </section>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* VIETQR PAYMENT MODAL */}
      {showQrModal && ticket && (
        <div className="sd-modal-backdrop" role="dialog" aria-modal="true">
          <div className="sd-modal">
            <div className="sd-modal-head">
              <h3>
                <CreditCard size={18} /> Thanh toán VietQR
              </h3>
              <button
                type="button"
                className="sd-icon-btn"
                onClick={() => setShowQrModal(false)}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>

            <div className="sd-qr-box">
              <div className="sd-qr-placeholder">
                <QrCode size={120} />
              </div>
              <p className="sd-qr-amount">{formatCurrency(totalQuote)}</p>
              <span className="sd-qr-memo">Nội dung CK: {ticket.code}</span>
            </div>

            <button
              type="button"
              className="sd-btn sd-btn-outline sd-btn-full"
              onClick={() => {
                setShowQrModal(false);
                void fetchTicket(ticket.code, ticket.phoneLast4);
              }}
            >
              Kiểm tra trạng thái thanh toán
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
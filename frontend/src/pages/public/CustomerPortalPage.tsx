import { FormEvent, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { lookupPortalTicket, respondPortalQuote, submitPortalReview } from "../../api/portal";
import type { PortalLookup, PortalTicketView } from "../../api/types";
import StatusBadge from "../../components/StatusBadge";

const statusNames: Record<string, string> = {
  RECEIVED: "Tiếp nhận",
  INSPECTING: "Đang kiểm tra",
  QUOTED: "Đã lập báo giá",
  WAITING_CONFIRMATION: "Chờ xác nhận",
  REPAIRING: "Đang sửa chữa",
  QA_CHECKING: "Kiểm tra chất lượng",
  COMPLETED: "Hoàn tất",
  DELIVERED: "Đã bàn giao",
  ON_HOLD: "Tạm dừng",
  CANCELLED: "Đã hủy",
};

function messageOf(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: unknown } }).response;
    const data = response?.data;
    if (typeof data === "object" && data !== null && "message" in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message;
    }
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function formatDate(value: string | null | undefined): string {
  return value ? new Date(value).toLocaleString("vi-VN") : "Chưa xác định";
}

export default function CustomerPortalPage() {
  const [params] = useSearchParams();
  const [ticket, setTicket] = useState<PortalTicketView | null>(null);
  const [lookupProof, setLookupProof] = useState<PortalLookup | null>(null);
  const [ticketCode, setTicketCode] = useState(params.get("ticket") ?? "");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewScore, setReviewScore] = useState("5");
  const [reviewComment, setReviewComment] = useState("");
  const [feedbackTags, setFeedbackTags] = useState("");

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const proof = { ticketCode: ticketCode.trim(), phoneLast4: phoneLast4.trim() };
    setLoading(true);
    setError("");
    setActionError("");
    setSuccess("");
    setTicket(null);
    try {
      const result = await lookupPortalTicket(proof);
      setTicket(result);
      setLookupProof(proof);
    } catch (cause) {
      setLookupProof(null);
      setError(messageOf(cause, "Không thể tra cứu phiếu. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  async function decideQuote(approved: boolean) {
    if (!lookupProof) return;
    if (!approved && rejectionReason.trim().length < 10) {
      setActionError("Lý do từ chối cần có ít nhất 10 ký tự.");
      return;
    }
    setActionBusy(true);
    setActionError("");
    setSuccess("");
    try {
      await respondPortalQuote({
        lookup: lookupProof,
        approved,
        reason: approved ? undefined : rejectionReason.trim(),
      });
      setSuccess(approved ? "Bạn đã xác nhận báo giá." : "Đã ghi nhận yêu cầu từ chối báo giá.");
      setRejectionReason("");
      try {
        setTicket(await lookupPortalTicket(lookupProof));
      } catch (cause) {
        setActionError(`Đã ghi nhận phản hồi nhưng chưa tải được trạng thái mới: ${messageOf(cause, "vui lòng tra cứu lại.")}`);
      }
    } catch (cause) {
      setActionError(messageOf(cause, "Không thể gửi phản hồi báo giá."));
    } finally {
      setActionBusy(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lookupProof) return;
    setActionBusy(true);
    setActionError("");
    setSuccess("");
    try {
      await submitPortalReview({
        lookup: lookupProof,
        review: {
          score: Number(reviewScore),
          comment: reviewComment.trim() || undefined,
          feedbackTags: feedbackTags.trim() || undefined,
        },
      });
      setSuccess("Cảm ơn bạn đã gửi đánh giá dịch vụ.");
    } catch (cause) {
      setActionError(messageOf(cause, "Không thể gửi đánh giá."));
    } finally {
      setActionBusy(false);
    }
  }

  const pendingQuote = ticket?.status === "WAITING_CONFIRMATION"
    ? ticket.quotations.find((quote) => quote.status === "SENT")
    : undefined;

  return <main className="portal-page">
    <div className="portal-heading">
      <span className="eyebrow"><ShieldCheck size={15} /> CUSTOMER PORTAL</span>
      <h1>Theo dõi hành trình thiết bị</h1>
      <p>Nhập mã phiếu và 4 số cuối điện thoại để xem tiến độ sửa chữa an toàn.</p>
    </div>
    <form className="lookup-card" onSubmit={(event) => void lookup(event)}>
      <label>Mã phiếu sửa chữa
        <input value={ticketCode} onChange={(event) => setTicketCode(event.target.value)} placeholder="Nhập mã phiếu sửa chữa" required />
      </label>
      <label>4 số cuối điện thoại
        <input value={phoneLast4} onChange={(event) => setPhoneLast4(event.target.value)} inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="••••" required />
      </label>
      <button className="button button-primary" type="submit" disabled={loading}>
        <Search size={17} />{loading ? "Đang tra cứu..." : "Tra cứu phiếu"}
      </button>
      {error && <p className="form-error lookup-error" role="alert">{error}</p>}
    </form>

    {ticket && <section className="ticket-result" aria-live="polite">
      <div className="result-title">
        <div><span className="eyebrow">PHIẾU SỬA CHỮA</span><h2>{ticket.ticketCode}</h2></div>
        <StatusBadge status={ticket.status} />
      </div>
      <div className="result-device">
        <span>Thiết bị</span><strong>{[ticket.brand, ticket.model].filter(Boolean).join(" ") || "Chưa cập nhật"}</strong>
        <span>Mã định danh</span><strong>{ticket.maskedIdentifier}</strong>
        <span>Mức ưu tiên</span><strong>{ticket.priority}</strong>
        <span>Ngày tiếp nhận</span><strong>{formatDate(ticket.receivedAt)}</strong>
        <span>Dự kiến hoàn tất</span><strong>{formatDate(ticket.expectedCompletionAt)}</strong>
      </div>

      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      {success && <p className="inline-notice" role="status">{success}</p>}

      {ticket.quotations.length > 0 && <section className="portal-result-section">
        <h3>Báo giá</h3>
        {ticket.quotations.map((quote) => <article className="portal-quote" key={quote.version}>
          <div><b>Bản {quote.version}</b><span>{quote.status}</span></div>
          <strong>{formatMoney(quote.totalAmount)}</strong>
          {quote.note && <p>{quote.note}</p>}
          {pendingQuote?.version === quote.version && <div className="portal-quote-actions">
            <label>Lý do từ chối (tối thiểu 10 ký tự)
              <input value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} minLength={10} />
            </label>
            <button className="button button-outline" type="button" disabled={actionBusy} onClick={() => void decideQuote(false)}>Từ chối báo giá</button>
            <button className="button button-primary" type="button" disabled={actionBusy} onClick={() => void decideQuote(true)}>Chấp nhận báo giá</button>
          </div>}
        </article>)}
      </section>}

      {ticket.timeline.length > 0 && <section className="portal-result-section">
        <h3>Lịch sử xử lý</h3>
        <div className="timeline">
          {ticket.timeline.map((item, index) => <div className="timeline-row" key={`${item.occurredAt}-${index}`}>
            <span className="timeline-dot" />
            <div>
              <strong>{item.fromStatus ? `${statusNames[item.fromStatus] ?? item.fromStatus} → ` : ""}{statusNames[item.toStatus] ?? item.toStatus}</strong>
              {item.note && <small>{item.note}</small>}
              <small>{formatDate(item.occurredAt)}</small>
            </div>
          </div>)}
        </div>
      </section>}

      {ticket.evidence.length > 0 && <section className="portal-result-section">
        <h3>Ảnh tiếp nhận và bàn giao</h3>
        <div className="portal-evidence-grid">
          {ticket.evidence.map((item) => <a href={item.imageUrl} target="_blank" rel="noreferrer" key={`${item.phase}-${item.capturedAt}`}>
            <img src={item.imageUrl} alt={item.description || `Ảnh ${item.phase.toLowerCase()}`} loading="lazy" />
            <span>{item.phase} · {formatDate(item.capturedAt)}</span>
          </a>)}
        </div>
      </section>}

      {ticket.status === "DELIVERED" && <form className="portal-result-section portal-review-form" onSubmit={(event) => void submitReview(event)}>
        <h3>Đánh giá dịch vụ</h3>
        <label>Điểm đánh giá
          <select value={reviewScore} onChange={(event) => setReviewScore(event.target.value)}>
            {[5, 4, 3, 2, 1].map((score) => <option value={score} key={score}>{score} / 5</option>)}
          </select>
        </label>
        <label>Nhận xét<input value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} maxLength={2000} /></label>
        <label>Điểm nổi bật<input value={feedbackTags} onChange={(event) => setFeedbackTags(event.target.value)} placeholder="Chất lượng, đúng hẹn..." maxLength={500} /></label>
        <button className="button button-primary" type="submit" disabled={actionBusy}>Gửi đánh giá</button>
      </form>}
    </section>}
  </main>;
}

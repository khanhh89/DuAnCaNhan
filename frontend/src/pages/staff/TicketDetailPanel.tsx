import { FormEvent, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { listUsers } from "../../api/directory";
import { persistTicketEvidence } from "../../api/evidence";
import { listParts, returnPart, usePart } from "../../api/inventory";
import {
  assignTicket,
  createQuotation,
  getTicket,
  getTicketTimeline,
  listTicketEvidence,
  listTicketPartUsages,
  listTicketQuotes,
  transitionTicket,
  type QuoteInput,
} from "../../api/tickets";
import type {
  Part,
  PartUsage,
  Quotation,
  TicketEvidence,
  TicketStatus,
  TicketTimelineItem,
  TicketView,
  UserProfile,
} from "../../api/types";
import StatusBadge from "../../components/StatusBadge";

type Props = {
  ticketId: string;
  user: UserProfile;
  onClose: () => void;
  onChanged: () => void;
};

const transitions: Record<TicketStatus, TicketStatus[]> = {
  RECEIVED: ["INSPECTING", "CANCELLED"],
  INSPECTING: ["QUOTED", "REPAIRING", "COMPLETED"],
  QUOTED: ["WAITING_CONFIRMATION"],
  WAITING_CONFIRMATION: ["REPAIRING", "QUOTED", "CANCELLED"],
  REPAIRING: ["QA_CHECKING", "ON_HOLD", "QUOTED"],
  QA_CHECKING: ["REPAIRING", "COMPLETED"],
  COMPLETED: ["DELIVERED"],
  DELIVERED: [],
  ON_HOLD: ["REPAIRING", "CANCELLED"],
  CANCELLED: [],
};

const statusLabels: Record<TicketStatus, string> = {
  RECEIVED: "Tiếp nhận",
  INSPECTING: "Đang kiểm tra",
  QUOTED: "Đã lập báo giá",
  WAITING_CONFIRMATION: "Chờ khách xác nhận",
  REPAIRING: "Đang sửa chữa",
  QA_CHECKING: "Kiểm tra chất lượng",
  COMPLETED: "Hoàn tất",
  DELIVERED: "Đã bàn giao",
  ON_HOLD: "Tạm dừng",
  CANCELLED: "Đã hủy",
};

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function allowedTransitions(status: TicketStatus, role: UserProfile["role"]): TicketStatus[] {
  const allowed = transitions[status];
  if (role === "ADMIN" || role === "MANAGER") return allowed;
  if (role === "RECEPTIONIST") {
    if (status === "RECEIVED") return ["INSPECTING", "CANCELLED"];
    if (status === "COMPLETED") return ["DELIVERED"];
    return [];
  }
  if (status === "INSPECTING") return ["REPAIRING", "COMPLETED"];
  if (status === "REPAIRING") return ["QA_CHECKING", "ON_HOLD"];
  if (status === "QA_CHECKING") return ["REPAIRING", "COMPLETED"];
  if (status === "ON_HOLD") return ["REPAIRING"];
  return [];
}

export default function TicketDetailPanel({ ticketId, user, onClose, onChanged }: Props) {
  const [ticket, setTicket] = useState<TicketView | null>(null);
  const [timeline, setTimeline] = useState<TicketTimelineItem[]>([]);
  const [evidence, setEvidence] = useState<TicketEvidence[]>([]);
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [partUsages, setPartUsages] = useState<PartUsage[]>([]);
  const [technicians, setTechnicians] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reloadId, setReloadId] = useState(0);
  const [technicianId, setTechnicianId] = useState("");
  const [assignmentReason, setAssignmentReason] = useState("");
  const [nextStatus, setNextStatus] = useState<TicketStatus | "">("");
  const [transitionNote, setTransitionNote] = useState("");
  const [quoteLabor, setQuoteLabor] = useState("0");
  const [quoteDiscount, setQuoteDiscount] = useState("0");
  const [quotePartId, setQuotePartId] = useState("");
  const [quotePartQuantity, setQuotePartQuantity] = useState("1");
  const [quoteDescription, setQuoteDescription] = useState("");
  const [quoteItemAmount, setQuoteItemAmount] = useState("0");
  const [quoteNote, setQuoteNote] = useState("");
  const [issuePartId, setIssuePartId] = useState("");
  const [issueQuantity, setIssueQuantity] = useState("1");
  const [handoverFile, setHandoverFile] = useState<File | null>(null);

  const nextStatuses = useMemo(
    () => ticket ? allowedTransitions(ticket.status, user.role) : [],
    [ticket, user.role],
  );
  const techniciansById = useMemo(
    () => new Map(technicians.map((technician) => [technician.id, technician.fullName])),
    [technicians],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    const technicianRequest = user.role === "ADMIN" || user.role === "MANAGER"
      ? listUsers({ role: "TECHNICIAN" })
      : Promise.resolve([]);

    Promise.all([
      getTicket(ticketId),
      getTicketTimeline(ticketId),
      listTicketEvidence(ticketId),
      listTicketQuotes(ticketId),
      listParts(),
      listTicketPartUsages(ticketId),
      technicianRequest,
    ])
      .then(([nextTicket, nextTimeline, nextEvidence, nextQuotes, nextParts, nextUsages, nextTechnicians]) => {
        if (!active) return;
        setTicket(nextTicket);
        setTimeline(nextTimeline);
        setEvidence(nextEvidence);
        setQuotes(nextQuotes);
        setParts(nextParts);
        setPartUsages(nextUsages);
        setTechnicians(nextTechnicians.filter((technician) =>
          user.role === "ADMIN" || technician.branchId === user.branchId,
        ));
        setTechnicianId(nextTicket.technicianId ?? "");
        setIssuePartId(nextParts.find((part) => part.stockQuantity > 0)?.id ?? "");
      })
      .catch((cause: unknown) => {
        if (active) setLoadError(messageOf(cause, "Không thể tải thông tin phiếu."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ticketId, user, reloadId]);

  async function mutate(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setMutationError("");
    try {
      await action();
      onChanged();
      setReloadId((current) => current + 1);
      return true;
    } catch (cause) {
      setMutationError(messageOf(cause, "Thao tác không thành công."));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!technicianId) {
      setMutationError("Hãy chọn kỹ thuật viên.");
      return;
    }
    await mutate(() => assignTicket(ticketId, technicianId, assignmentReason));
  }

  async function saveTransition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nextStatus) return;
    if (await mutate(() => transitionTicket(ticketId, nextStatus, transitionNote))) {
      setTransitionNote("");
      setNextStatus("");
    }
  }

  async function saveQuotation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedPart = parts.find((part) => part.id === quotePartId);
    const items: QuoteInput["items"] = [];
    if (selectedPart) {
      items.push({
        partId: selectedPart.id,
        description: selectedPart.name,
        quantity: Number(quotePartQuantity),
        unitPrice: selectedPart.unitPrice,
      });
    }
    if (quoteDescription.trim()) {
      items.push({
        description: quoteDescription.trim(),
        quantity: 1,
        unitPrice: Number(quoteItemAmount),
      });
    }
    const input: QuoteInput = {
      laborAmount: Number(quoteLabor),
      discountAmount: Number(quoteDiscount),
      note: quoteNote.trim() || undefined,
      items,
    };
    if (input.laborAmount <= 0 && items.length === 0) {
      setMutationError("Báo giá cần có chi phí nhân công hoặc ít nhất một hạng mục.");
      return;
    }
    await mutate(() => createQuotation(ticketId, input));
  }

  async function saveHandoverEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!handoverFile) {
      setMutationError("Hãy chọn ảnh bàn giao.");
      return;
    }
    if (await mutate(() => persistTicketEvidence(ticketId, handoverFile, "HANDOVER", handoverFile.name)))
      setHandoverFile(null);
  }

  async function issuePart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!issuePartId) {
      setMutationError("Hãy chọn linh kiện còn tồn kho.");
      return;
    }
    await mutate(() => usePart(ticketId, issuePartId, Number(issueQuantity)));
  }

  const canManageAssignment = user.role === "ADMIN" || user.role === "MANAGER";
  const canIssueParts = user.role !== "RECEPTIONIST" && ticket?.status === "REPAIRING";

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-card ticket-detail-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Đóng chi tiết phiếu"><X /></button>
        {loading && <div className="inline-notice" role="status">Đang tải chi tiết phiếu...</div>}
        {!loading && loadError && (
          <div className="form-error" role="alert">
            {loadError}
            <button className="text-button" type="button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button>
          </div>
        )}
        {!loading && !loadError && ticket && (
          <>
            <div className="ticket-detail-heading">
              <span className="eyebrow">CHI TIẾT PHIẾU</span>
              <h2 id="ticket-detail-title">{ticket.ticketCode}</h2>
              <StatusBadge status={ticket.status} />
              <p>{ticket.issueDescription || "Chưa có mô tả sự cố."}</p>
            </div>
            {mutationError && <div className="form-error" role="alert">{mutationError}</div>}

            {nextStatuses.length > 0 && (
              <form className="form-stack ticket-action" onSubmit={(event) => void saveTransition(event)}>
                <h3>Cập nhật trạng thái</h3>
                <label>Trạng thái mới
                  <select value={nextStatus} onChange={(event) => setNextStatus(event.target.value as TicketStatus | "")} required>
                    <option value="">Chọn trạng thái</option>
                    {nextStatuses.map((status) => <option value={status} key={status}>{statusLabels[status]}</option>)}
                  </select>
                </label>
                {(nextStatus === "ON_HOLD" || nextStatus === "CANCELLED") && (
                  <label>Lý do<textarea value={transitionNote} onChange={(event) => setTransitionNote(event.target.value)} minLength={10} required /></label>
                )}
                <button className="button button-primary" type="submit" disabled={busy || !nextStatus}>Cập nhật trạng thái</button>
              </form>
            )}

            {canManageAssignment && ticket.status !== "DELIVERED" && ticket.status !== "CANCELLED" && (
              <form className="form-stack ticket-action" onSubmit={(event) => void saveAssignment(event)}>
                <h3>Điều phối kỹ thuật viên</h3>
                <label>Kỹ thuật viên
                  <select value={technicianId} onChange={(event) => setTechnicianId(event.target.value)} required>
                    <option value="">Chọn kỹ thuật viên</option>
                    {technicians.map((technician) => <option key={technician.id} value={technician.id}>{technician.fullName}</option>)}
                  </select>
                </label>
                <label>Lý do điều phối
                  <input value={assignmentReason} onChange={(event) => setAssignmentReason(event.target.value)} required minLength={1} />
                </label>
                <button className="button button-outline" type="submit" disabled={busy || !technicianId}>Lưu phân công</button>
                <small className="muted">Hiện tại: {ticket.technicianId ? techniciansById.get(ticket.technicianId) ?? "Kỹ thuật viên đã phân công" : "Chưa phân công"}</small>
              </form>
            )}

            {ticket.status !== "DELIVERED" && ticket.status !== "CANCELLED" && (
              <form className="form-stack ticket-action" onSubmit={(event) => void saveQuotation(event)}>
                <h3>Lập báo giá</h3>
                <div className="form-grid">
                  <label>Nhân công (₫)<input type="number" min="0" step="1000" value={quoteLabor} onChange={(event) => setQuoteLabor(event.target.value)} /></label>
                  <label>Giảm giá (₫)<input type="number" min="0" step="1000" value={quoteDiscount} onChange={(event) => setQuoteDiscount(event.target.value)} /></label>
                  <label>Linh kiện
                    <select value={quotePartId} onChange={(event) => setQuotePartId(event.target.value)}>
                      <option value="">Không chọn linh kiện</option>
                      {parts.filter((part) => part.stockQuantity > 0).map((part) => (
                        <option value={part.id} key={part.id}>{part.name} · còn {part.stockQuantity}</option>
                      ))}
                    </select>
                  </label>
                  <label>Số lượng linh kiện<input type="number" min="1" value={quotePartQuantity} onChange={(event) => setQuotePartQuantity(event.target.value)} disabled={!quotePartId} /></label>
                  <label>Hạng mục khác<input value={quoteDescription} onChange={(event) => setQuoteDescription(event.target.value)} placeholder="Ví dụ: công thay thế" /></label>
                  <label>Chi phí hạng mục (₫)<input type="number" min="0" step="1000" value={quoteItemAmount} onChange={(event) => setQuoteItemAmount(event.target.value)} disabled={!quoteDescription.trim()} /></label>
                  <label className="full-span">Ghi chú<input value={quoteNote} onChange={(event) => setQuoteNote(event.target.value)} /></label>
                </div>
                <button className="button button-primary" type="submit" disabled={busy}>Gửi báo giá cho khách</button>
              </form>
            )}

            <form className="form-stack ticket-action" onSubmit={(event) => void saveHandoverEvidence(event)}>
              <h3>Ảnh bàn giao</h3>
              <label>Chọn ảnh
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setHandoverFile(event.target.files?.[0] ?? null)} />
              </label>
              <button className="button button-outline" type="submit" disabled={busy || !handoverFile}>Tải ảnh bàn giao lên</button>
            </form>

            {canIssueParts && (
              <form className="form-stack ticket-action" onSubmit={(event) => void issuePart(event)}>
                <h3>Xuất linh kiện cho phiếu</h3>
                <label>Linh kiện
                  <select value={issuePartId} onChange={(event) => setIssuePartId(event.target.value)} required>
                    <option value="">Chọn linh kiện</option>
                    {parts.filter((part) => part.stockQuantity > 0).map((part) => (
                      <option value={part.id} key={part.id}>{part.name} · còn {part.stockQuantity}</option>
                    ))}
                  </select>
                </label>
                <label>Số lượng<input type="number" min="1" value={issueQuantity} onChange={(event) => setIssueQuantity(event.target.value)} required /></label>
                <button className="button button-outline" type="submit" disabled={busy || parts.every((part) => part.stockQuantity <= 0)}>Xuất linh kiện</button>
              </form>
            )}

            <section className="ticket-action">
              <h3>Linh kiện đã xuất</h3>
              {partUsages.length === 0 && <p className="muted">Phiếu chưa có linh kiện đang sử dụng.</p>}
              {partUsages.map((usage) => {
                const part = parts.find((item) => item.id === usage.partId);
                return <div className="ticket-detail-row" key={usage.id}>
                  <span>{part?.name ?? usage.partId} × {usage.quantity}</span>
                  <span>{formatMoney(usage.unitPrice * usage.quantity)}</span>
                  {user.role !== "RECEPTIONIST" && <button className="text-button" type="button" disabled={busy} onClick={() => void mutate(() => returnPart(usage.id))}>Hoàn kho</button>}
                </div>;
              })}
            </section>

            <section className="ticket-action">
              <h3>Báo giá đã gửi</h3>
              {quotes.length === 0 && <p className="muted">Chưa có báo giá.</p>}
              {quotes.map((quote) => <div className="ticket-detail-row" key={quote.id}>
                <span>Bản {quote.version} · {quote.status}</span><b>{formatMoney(quote.totalAmount)}</b>
              </div>)}
            </section>

            <section className="ticket-action">
              <h3>Bằng chứng</h3>
              {evidence.length === 0 && <p className="muted">Chưa có ảnh/bằng chứng.</p>}
              {evidence.map((item) => <div className="ticket-detail-row" key={item.id}>
                <span>{item.phase} · {item.description || "Không có mô tả"}</span>
                <time>{new Date(item.capturedAt).toLocaleString("vi-VN")}</time>
              </div>)}
            </section>

            <section className="ticket-action">
              <h3>Lịch sử trạng thái</h3>
              {timeline.length === 0 && <p className="muted">Chưa có lịch sử.</p>}
              {timeline.map((item) => <div className="ticket-detail-row" key={item.id}>
                <span>{item.fromStatus ? `${statusLabels[item.fromStatus]} → ` : ""}{statusLabels[item.toStatus]}</span>
                <span>{item.note || "—"} · {new Date(item.occurredAt).toLocaleString("vi-VN")}</span>
              </div>)}
            </section>
          </>
        )}
      </section>
    </div>
  );
}

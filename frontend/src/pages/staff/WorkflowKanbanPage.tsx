import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { listUsers } from "../../api/directory";
import { listTickets } from "../../api/tickets";
import type { TicketStatus, TicketView, UserProfile } from "../../api/types";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import TicketDetailPanel from "./TicketDetailPanel";

const ticketStatuses: Array<{ value: TicketStatus; label: string }> = [
  { value: "RECEIVED", label: "Tiếp nhận" },
  { value: "INSPECTING", label: "Đang kiểm tra" },
  { value: "QUOTED", label: "Đã lập báo giá" },
  { value: "WAITING_CONFIRMATION", label: "Chờ xác nhận" },
  { value: "REPAIRING", label: "Đang sửa chữa" },
  { value: "ON_HOLD", label: "Tạm dừng" },
  { value: "QA_CHECKING", label: "Kiểm tra chất lượng" },
  { value: "COMPLETED", label: "Hoàn tất" },
  { value: "DELIVERED", label: "Đã bàn giao" },
  { value: "CANCELLED", label: "Đã hủy" },
];

const workflowColumns: Array<{ title: string; statuses: TicketStatus[] }> = [
  { title: "Tiếp nhận", statuses: ["RECEIVED"] },
  { title: "Kiểm tra & báo giá", statuses: ["INSPECTING", "QUOTED", "WAITING_CONFIRMATION"] },
  { title: "Sửa chữa", statuses: ["REPAIRING", "ON_HOLD"] },
  { title: "Kiểm tra chất lượng", statuses: ["QA_CHECKING"] },
  { title: "Hoàn tất & bàn giao", statuses: ["COMPLETED", "DELIVERED"] },
  { title: "Đã hủy", statuses: ["CANCELLED"] },
];

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function WorkflowKanbanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<TicketView[]>([]);
  const [technicians, setTechnicians] = useState<UserProfile[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [technicianId, setTechnicianId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [technicianError, setTechnicianError] = useState("");
  const [reloadId, setReloadId] = useState(0);
  const [technicianReloadId, setTechnicianReloadId] = useState(0);
  const [selectedTicketId, setSelectedTicketId] = useState("");

  const refresh = useCallback(() => setReloadId((current) => current + 1), []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      listTickets({
        status: status || undefined,
        q: query.trim() || undefined,
      })
        .then((result) => {
          if (active) setTickets(result);
        })
        .catch((cause: unknown) => {
          if (active) setError(messageOf(cause, "Không thể tải danh sách phiếu."));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, status, reloadId]);

  useEffect(() => {
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      setTechnicians([]);
      setTechnicianError("");
      return;
    }
    let active = true;
    setTechnicianError("");
    listUsers({ role: "TECHNICIAN" })
      .then((result) => {
        if (active) setTechnicians(result);
      })
      .catch((cause: unknown) => {
        if (active) setTechnicianError(messageOf(cause, "Không thể tải danh sách kỹ thuật viên."));
      });
    return () => {
      active = false;
    };
  }, [user, technicianReloadId]);

  const techniciansById = useMemo(
    () => new Map(technicians.map((technician) => [technician.id, technician.fullName])),
    [technicians],
  );
  const filteredTickets = useMemo(
    () => tickets.filter((ticket) => !technicianId || ticket.technicianId === technicianId),
    [tickets, technicianId],
  );
  const columns = useMemo(() => workflowColumns.map((column) => ({
    ...column,
    tickets: filteredTickets.filter((ticket) => column.statuses.includes(ticket.status)),
  })), [filteredTickets]);

  if (!user) return null;

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">NGHIỆP VỤ / WORKFLOW · F07–F10</span>
        <h1>Phiếu sửa chữa</h1>
        <p>Quản lý trạng thái, báo giá và điều phối công việc theo phạm vi được cấp quyền.</p>
      </div>
      {(user.role === "ADMIN" || user.role === "MANAGER" || user.role === "RECEPTIONIST") && (
        <button className="button button-primary" type="button" onClick={() => navigate("/staff/tiep-nhan")}>
          <Plus size={16} /> Tạo phiếu mới
        </button>
      )}
    </div>
    <div className="board-toolbar">
      <div className="search-field">
        <Search size={16} />
        <input
          aria-label="Tìm mã phiếu"
          placeholder="Tìm theo mã phiếu..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <select aria-label="Lọc trạng thái" value={status} onChange={(event) => setStatus(event.target.value as TicketStatus | "")}>
        <option value="">Tất cả trạng thái</option>
        {ticketStatuses.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
      </select>
      {(user.role === "ADMIN" || user.role === "MANAGER") && (
        <select aria-label="Lọc kỹ thuật viên" value={technicianId} onChange={(event) => setTechnicianId(event.target.value)}>
          <option value="">Tất cả kỹ thuật viên</option>
          {technicians.map((technician) => <option value={technician.id} key={technician.id}>{technician.fullName}</option>)}
        </select>
      )}
    </div>
    {technicianError && <div className="form-error" role="alert">{technicianError} <button className="text-button" type="button" onClick={() => setTechnicianReloadId((current) => current + 1)}>Tải lại</button></div>}
    {error && <div className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={refresh}>Thử lại</button></div>}
    {loading && <div className="inline-notice" role="status">Đang tải phiếu sửa chữa...</div>}
    {!loading && !error && filteredTickets.length === 0 && (
      <div className="inline-notice" role="status">Không có phiếu nào phù hợp bộ lọc.</div>
    )}
    {!loading && !error && filteredTickets.length > 0 && (
      <div className="kanban-board">
        {columns.map((column) => <section className="kanban-column" key={column.title}>
          <div className="kanban-column-title">
            <span>{column.title}</span><span className="column-count">{column.tickets.length}</span>
          </div>
          {column.tickets.map((ticket) => <button
            className="kanban-card"
            key={ticket.id}
            type="button"
            onClick={() => setSelectedTicketId(ticket.id)}
          >
            <span className="kanban-card-top"><b>{ticket.ticketCode}</b></span>
            <strong>{ticket.issueDescription || "Chưa có mô tả sự cố."}</strong>
            <span className="kanban-card-meta"><StatusBadge status={ticket.status} /></span>
            <span className="ticket-owner">
              {ticket.technicianId ? techniciansById.get(ticket.technicianId) ?? "Đã phân công" : "Chưa phân công"}
              {ticket.slaDueAt && <time className="card-date">Hạn SLA: {new Date(ticket.slaDueAt).toLocaleDateString("vi-VN")}</time>}
            </span>
          </button>)}
          {column.tickets.length === 0 && <div className="inline-notice" role="status">Chưa có phiếu.</div>}
        </section>)}
      </div>
    )}
    {selectedTicketId && <TicketDetailPanel
      ticketId={selectedTicketId}
      user={user}
      onClose={() => setSelectedTicketId("")}
      onChanged={refresh}
    />}
  </>;
}

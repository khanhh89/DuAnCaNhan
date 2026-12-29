import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { assignTicket, listTickets, transitionTicket } from "../../api/tickets";
import { listUsers } from "../../api/directory";
import type { TicketStatus, TicketView, UserProfile } from "../../api/types";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useAuth } from "../../context/AuthContext";
import TicketDetailPanel from "./TicketDetailPanel";

type KanbanColumn = {
  id: string;
  title: string;
  statuses: TicketStatus[];
  accentClass: string;
  badgeClass: string;
};

const COLUMNS: KanbanColumn[] = [
  {
    id: "INTAKE",
    title: "Tiếp nhận & Kiểm tra",
    statuses: ["RECEIVED", "INSPECTING"],
    accentClass: "border-t-sky-600",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    id: "QUOTING",
    title: "Báo giá & Chờ duyệt",
    statuses: ["QUOTED", "WAITING_CONFIRMATION"],
    accentClass: "border-t-amber-500",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    id: "REPAIRING",
    title: "Đang sửa chữa",
    statuses: ["REPAIRING", "ON_HOLD"],
    accentClass: "border-t-[#146c60]",
    badgeClass: "bg-teal-50 text-[#146c60] border-teal-200",
  },
  {
    id: "QC_DONE",
    title: "Kiểm định QC & Hoàn tất",
    statuses: ["QA_CHECKING", "COMPLETED"],
    accentClass: "border-t-[#c84b11]",
    badgeClass: "bg-orange-50 text-[#c84b11] border-orange-200",
  },
];

const STATUS_LABELS: Record<TicketStatus, string> = {
  RECEIVED: "Mới tiếp nhận",
  INSPECTING: "Đang kiểm tra",
  QUOTED: "Đã báo giá",
  WAITING_CONFIRMATION: "Chờ khách duyệt",
  REPAIRING: "Đang sửa chữa",
  QA_CHECKING: "Kiểm tra QC",
  COMPLETED: "Hoàn tất sửa",
  DELIVERED: "Đã giao máy",
  ON_HOLD: "Tạm giữ",
  CANCELLED: "Đã hủy",
};

const NEXT_STATUS_SUGGESTIONS: Partial<Record<TicketStatus, TicketStatus[]>> = {
  RECEIVED: ["INSPECTING", "CANCELLED"],
  INSPECTING: ["QUOTED", "REPAIRING", "ON_HOLD", "COMPLETED", "CANCELLED"],
  QUOTED: ["WAITING_CONFIRMATION", "REPAIRING", "CANCELLED"],
  WAITING_CONFIRMATION: ["REPAIRING", "QUOTED", "CANCELLED"],
  REPAIRING: ["QA_CHECKING", "ON_HOLD", "QUOTED"],
  ON_HOLD: ["INSPECTING", "REPAIRING", "CANCELLED"],
  QA_CHECKING: ["COMPLETED", "REPAIRING"],
  COMPLETED: ["DELIVERED"],
};

const PRIORITY_BADGE: Record<TicketView["priority"], string> = {
  URGENT: "bg-rose-50 text-rose-700 border-rose-200",
  HIGH: "bg-amber-50 text-amber-700 border-amber-200",
  NORMAL: "bg-sky-50 text-sky-700 border-sky-200",
  LOW: "bg-slate-100 text-slate-600 border-slate-200",
};

function formatSla(slaDueAt?: string | null): { text: string; overdue: boolean } {
  if (!slaDueAt) return { text: "Chưa đặt SLA", overdue: false };
  const diffMs = new Date(slaDueAt).getTime() - Date.now();
  const absHours = Math.floor(Math.abs(diffMs) / 3600_000);
  const absMins = Math.floor((Math.abs(diffMs) % 3600_000) / 60_000);
  if (diffMs < 0) {
    return {
      text: absHours > 0 ? `Quá hạn ${absHours}h ${absMins}p` : `Quá hạn ${absMins}p`,
      overdue: true,
    };
  }
  return {
    text: absHours > 0 ? `Còn ${absHours}h ${absMins}p` : `Còn ${absMins}p`,
    overdue: false,
  };
}

export default function WorkflowKanbanPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketView[]>([]);
  const [technicians, setTechnicians] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<"KANBAN" | "LIST">("KANBAN");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 3000);
  const [priorityFilter, setPriorityFilter] = useState<TicketView["priority"] | "ALL">("ALL");

  const [selectedTicket, setSelectedTicket] = useState<TicketView | null>(null);
  const [assignTechId, setAssignTechId] = useState("");
  const [assignReason, setAssignReason] = useState("Phân công xử lý");
  const [transitionNote, setTransitionNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [tList, uList] = await Promise.all([
        listTickets(),
        listUsers({ role: "TECHNICIAN" }).catch(() => [] as UserProfile[]),
      ]);
      setTickets(tList.filter((t) => t.status !== "DELIVERED" && t.status !== "CANCELLED"));
      setTechnicians(uList);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách phiếu sửa chữa.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const techNameById = useMemo(() => {
    const map = new Map<string, string>();
    technicians.forEach((t) => map.set(t.id, t.fullName));
    return map;
  }, [technicians]);

  const filteredTickets = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return tickets.filter((t) => {
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        t.ticketCode.toLowerCase().includes(q) ||
        (t.issueDescription ?? "").toLowerCase().includes(q)
      );
    });
  }, [tickets, debouncedSearch, priorityFilter]);

  async function handleAssign() {
    if (!selectedTicket || !assignTechId) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await assignTicket(selectedTicket.id, assignTechId, assignReason.trim() || "Phân công KTV");
      setSelectedTicket(updated);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể phân công kỹ thuật viên.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTransition(targetStatus: TicketStatus) {
    if (!selectedTicket) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await transitionTicket(selectedTicket.id, targetStatus, transitionNote.trim() || undefined);
      setTransitionNote("");
      setSelectedTicket(updated);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể chuyển trạng thái phiếu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#146c60] flex items-center justify-center">
            <Wrench size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">
              Xử lý sửa chữa & Điều phối kỹ thuật ({filteredTickets.length} phiếu)
            </h1>
            <p className="text-xs text-slate-500">
              Theo dõi tiến độ sửa chữa theo từng công đoạn, phân công kỹ thuật viên và kiểm soát SLA
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã phiếu, lỗi..."
              className="h-8 pl-8 pr-3 rounded-lg border border-slate-200 text-xs w-48 focus:outline-none focus:border-[#146c60]"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TicketView["priority"] | "ALL")}
            className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
          >
            <option value="ALL">Tất cả ưu tiên</option>
            <option value="URGENT">Khẩn cấp</option>
            <option value="HIGH">Ưu tiên cao</option>
            <option value="NORMAL">Bình thường</option>
            <option value="LOW">Thấp</option>
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("KANBAN")}
              className={`h-7 px-2.5 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === "KANBAN" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
              }`}
            >
              <LayoutGrid size={13} /> Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode("LIST")}
              className={`h-7 px-2.5 rounded-md text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === "LIST" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
              }`}
            >
              <List size={13} /> Danh sách
            </button>
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertTriangle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* KANBAN VIEW */}
      {viewMode === "KANBAN" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {COLUMNS.map((col) => {
            const colTickets = filteredTickets.filter((t) => col.statuses.includes(t.status));
            return (
              <div
                key={col.id}
                className={`bg-white border border-slate-200 border-t-4 ${col.accentClass} rounded-xl p-3 space-y-2.5 shadow-2xs`}
              >
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-extrabold text-slate-900">{col.title}</h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${col.badgeClass}`}>
                    {colTickets.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-0.5">
                  {colTickets.map((t) => {
                    const sla = formatSla(t.slaDueAt);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setSelectedTicket(t);
                          setAssignTechId(t.technicianId ?? "");
                        }}
                        className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#146c60] bg-slate-50/50 hover:bg-white transition-all space-y-2 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold text-slate-900">
                            {t.ticketCode}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${PRIORITY_BADGE[t.priority]}`}>
                            {t.priority}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          {STATUS_LABELS[t.status]}
                        </div>
                        {t.issueDescription && (
                          <p className="text-[11px] text-slate-500 line-clamp-2">{t.issueDescription}</p>
                        )}
                        <div className="pt-1.5 border-t border-slate-200/70 flex items-center justify-between text-[10px]">
                          <span className="text-slate-600 font-semibold truncate">
                            KTV: {t.technicianId ? techNameById.get(t.technicianId) ?? "Đã gán" : "Chưa gán"}
                          </span>
                          <span className={`font-bold flex items-center gap-1 ${sla.overdue ? "text-rose-600" : "text-slate-500"}`}>
                            <Clock size={10} /> {sla.text}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {colTickets.length === 0 && (
                    <p className="text-[11px] text-slate-400 text-center py-6">
                      {loading ? "Đang tải..." : "Không có phiếu"}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2 pr-3">Mã phiếu</th>
                <th className="py-2 pr-3">Trạng thái</th>
                <th className="py-2 pr-3">Ưu tiên</th>
                <th className="py-2 pr-3">Kỹ thuật viên</th>
                <th className="py-2 pr-3">Hạn SLA</th>
                <th className="py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.map((t) => {
                const sla = formatSla(t.slaDueAt);
                return (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono font-bold text-slate-900">{t.ticketCode}</td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-700">{STATUS_LABELS[t.status]}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${PRIORITY_BADGE[t.priority]}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {t.technicianId ? techNameById.get(t.technicianId) ?? "Đã gán" : "Chưa gán"}
                    </td>
                    <td className={`py-2.5 pr-3 font-bold ${sla.overdue ? "text-rose-600" : "text-slate-600"}`}>
                      {sla.text}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTicket(t);
                          setAssignTechId(t.technicianId ?? "");
                        }}
                        className="px-2.5 py-1 rounded-md bg-[#146c60] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Xử lý
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* DETAIL & ACTION MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-extrabold text-slate-900">
                  #{selectedTicket.ticketCode}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#146c60] border border-teal-200">
                  {STATUS_LABELS[selectedTicket.status]}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {/* Assign Technician */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-800 flex items-center gap-1.5">
                  <UserCheck size={14} className="text-[#146c60]" /> Phân công kỹ thuật viên
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={assignTechId}
                    onChange={(e) => setAssignTechId(e.target.value)}
                    className="flex-1 h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="">-- Chọn kỹ thuật viên --</option>
                    {technicians.map((tech) => (
                      <option key={tech.id} value={tech.id}>
                        {tech.fullName}
                      </option>
                    ))}
                  </select>
                  <input
                    value={assignReason}
                    onChange={(e) => setAssignReason(e.target.value)}
                    placeholder="Lý do phân công..."
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 bg-white"
                  />
                  <button
                    type="button"
                    disabled={busy || !assignTechId}
                    onClick={() => void handleAssign()}
                    className="h-9 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer disabled:opacity-50"
                  >
                    Gán KTV
                  </button>
                </div>
              </div>

              {/* Transition Status */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-extrabold text-slate-800 flex items-center gap-1.5">
                  <ArrowRight size={14} className="text-[#146c60]" /> Chuyển bước xử lý tiếp theo
                </div>
                <input
                  value={transitionNote}
                  onChange={(e) => setTransitionNote(e.target.value)}
                  placeholder="Ghi chú chuyển trạng thái (bắt buộc ≥ 10 ký tự nếu Tạm giữ / Hủy)..."
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {(NEXT_STATUS_SUGGESTIONS[selectedTicket.status] ?? []).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleTransition(st)}
                      className="h-8 px-3 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white font-bold cursor-pointer disabled:opacity-50"
                    >
                      → {STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Ticket Detail Panel */}
              {user && (
                <TicketDetailPanel
                  ticketId={selectedTicket.id}
                  user={user}
                  onClose={() => setSelectedTicket(null)}
                  onChanged={() => void loadData()}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

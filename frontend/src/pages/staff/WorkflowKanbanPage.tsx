import { FormEvent, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Cpu,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  User,
  Wrench,
  X,
} from "lucide-react";

type TicketStage = "INTAKE" | "QUOTING" | "REPAIRING" | "QC_READY";
type PriorityLevel = "NORMAL" | "URGENT" | "OVERDUE";

interface RepairTicket {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  serialOrImei: string;
  issueSummary: string;
  branchName: string;
  technician: string;
  stage: TicketStage;
  priority: PriorityLevel;
  slaRemainingLabel: string;
  estimatedCost: number;
  createdAt: string;
  checklistNote: string;
}

const STAGES: {
  id: TicketStage;
  title: string;
  accentClass: string;
  badgeClass: string;
}[] = [
  {
    id: "INTAKE",
    title: "Tiếp nhận & Chẩn đoán",
    accentClass: "border-t-sky-600",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    id: "QUOTING",
    title: "Chờ duyệt báo giá",
    accentClass: "border-t-amber-500",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    id: "REPAIRING",
    title: "Đang sửa chữa",
    accentClass: "border-t-[#146c60]",
    badgeClass: "bg-teal-50 text-[#146c60] border-teal-200",
  },
  {
    id: "QC_READY",
    title: "Kiểm định QC & Trả máy",
    accentClass: "border-t-[#c84b11]",
    badgeClass: "bg-orange-50 text-[#c84b11] border-orange-200",
  },
];

const INITIAL_TICKETS: RepairTicket[] = [
  {
    id: "t-1",
    code: "SC-2026-0418",
    customerName: "Phạm Gia Huy",
    customerPhone: "0904 998 712",
    deviceModel: "MacBook Air M1 13\"",
    serialOrImei: "C02ZL19MMD6R",
    issueSummary: "Sọc màn hình LCD Retina, cần thay cụm màn hình",
    branchName: "Chi nhánh Hà Đông",
    technician: "Văn Minh",
    stage: "REPAIRING",
    priority: "OVERDUE",
    slaRemainingLabel: "Quá hạn 42 phút",
    estimatedCost: 6800000,
    createdAt: "16/12/2026 09:20",
    checklistNote: "Đã chụp 4 góc máy, tem niêm phong pin & main nguyên vẹn.",
  },
  {
    id: "t-2",
    code: "SC-2026-0421",
    customerName: "Trần Thị Lan Anh",
    customerPhone: "0912 334 899",
    deviceModel: "iPhone 15 Pro",
    serialOrImei: "354819204419201",
    issueSummary: "Sụt nguồn nhanh khi dùng camera, kiểm tra IC nguồn & pin",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    technician: "Quốc Tuấn",
    stage: "REPAIRING",
    priority: "URGENT",
    slaRemainingLabel: "Còn 15 phút",
    estimatedCost: 2800000,
    createdAt: "17/12/2026 08:45",
    checklistNote: "Face ID hoạt động bình thường, True Tone đầy đủ.",
  },
  {
    id: "t-3",
    code: "SC-2026-0425",
    customerName: "Lê Hoàng Long",
    customerPhone: "0968 221 104",
    deviceModel: "Samsung Galaxy S24 Ultra",
    serialOrImei: "R58W309KLMN",
    issueSummary: "Chân sạc USB-C lỏng, sạc chập chờn",
    branchName: "Chi nhánh Đống Đa",
    technician: "Hoàng Nam",
    stage: "QUOTING",
    priority: "NORMAL",
    slaRemainingLabel: "Còn 2h 30m",
    estimatedCost: 850000,
    createdAt: "17/12/2026 10:10",
    checklistNote: "Đã báo giá thay cụm bo sạc qua Zalo/SMS, chờ khách xác nhận.",
  },
  {
    id: "t-4",
    code: "SC-2026-0428",
    customerName: "Nguyễn Minh Tuấn",
    customerPhone: "0987 654 321",
    deviceModel: "MacBook Pro M2 14\"",
    serialOrImei: "FVFX9012QWER",
    issueSummary: "Thay pin chính hãng & vệ sinh keo tản nhiệt",
    branchName: "Chi nhánh Hà Đông",
    technician: "Văn Minh",
    stage: "QC_READY",
    priority: "NORMAL",
    slaRemainingLabel: "Hoàn tất sửa",
    estimatedCost: 4450000,
    createdAt: "16/12/2026 15:00",
    checklistNote: "Đang test stress CPU 15 phút & kiểm tra 12 hạng mục QC trước bàn giao.",
  },
  {
    id: "t-5",
    code: "SC-2026-0430",
    customerName: "Đỗ Thu Trang",
    customerPhone: "0975 112 880",
    deviceModel: "iPad Air M2 11\"",
    serialOrImei: "DMPX8821KJL9",
    issueSummary: "Nứt kính cảm ứng góc trên bên phải",
    branchName: "Chi nhánh Thanh Xuân",
    technician: "Chưa phân công",
    stage: "INTAKE",
    priority: "URGENT",
    slaRemainingLabel: "Còn 3h 15m",
    estimatedCost: 2400000,
    createdAt: "17/12/2026 11:30",
    checklistNote: "Vừa tiếp nhận tại quầy lễ tân, chờ chuyển kỹ thuật viên kiểm tra.",
  },
];

function formatVnd(amount: number) {
  return amount.toLocaleString("vi-VN") + " đ";
}

function getNextStage(current: TicketStage): TicketStage | null {
  const order: TicketStage[] = ["INTAKE", "QUOTING", "REPAIRING", "QC_READY"];
  const idx = order.indexOf(current);
  return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
}

function getStageTitle(stage: TicketStage): string {
  return STAGES.find((s) => s.id === stage)?.title ?? stage;
}

export default function WorkflowKanbanPage() {
  const [tickets, setTickets] = useState<RepairTicket[]>(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(INITIAL_TICKETS[0].id);
  const [keyword, setKeyword] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | PriorityLevel>("ALL");
  const [showIntakeModal, setShowIntakeModal] = useState(false);

  // Form tiếp nhận thiết bị mới
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deviceModel, setDeviceModel] = useState("");
  const [serialOrImei, setSerialOrImei] = useState("");
  const [issueSummary, setIssueSummary] = useState("");
  const [branchName, setBranchName] = useState("Chi nhánh Hà Đông");
  const [priority, setPriority] = useState<PriorityLevel>("NORMAL");
  const [estimatedCost, setEstimatedCost] = useState("1200000");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredTickets = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return tickets.filter((t) => {
      const matchPriority = priorityFilter === "ALL" || t.priority === priorityFilter;
      const matchQuery =
        !q ||
        t.code.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerPhone.replace(/\s+/g, "").includes(q.replace(/\s+/g, "")) ||
        t.deviceModel.toLowerCase().includes(q) ||
        t.serialOrImei.toLowerCase().includes(q);
      return matchPriority && matchQuery;
    });
  }, [tickets, keyword, priorityFilter]);

  const selectedTicket = useMemo(
    () =>
      tickets.find((t) => t.id === selectedTicketId) ?? filteredTickets[0] ?? tickets[0],
    [tickets, selectedTicketId, filteredTickets],
  );

  const stats = useMemo(() => {
    const total = tickets.length;
    const overdue = tickets.filter((t) => t.priority === "OVERDUE").length;
    const repairing = tickets.filter((t) => t.stage === "REPAIRING").length;
    const qcReady = tickets.filter((t) => t.stage === "QC_READY").length;
    return { total, overdue, repairing, qcReady };
  }, [tickets]);

  function handleMoveStage(ticketId: string, nextStage: TicketStage) {
    setTickets((prev) =>
      prev.map((item) => {
        if (item.id !== ticketId) return item;
        return {
          ...item,
          stage: nextStage,
          slaRemainingLabel:
            nextStage === "QC_READY" ? "Chờ xuất xưởng QC" : item.slaRemainingLabel,
        };
      }),
    );
  }

  function handleCreateIntakeTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!customerName.trim() || !customerPhone.trim() || !deviceModel.trim() || !issueSummary.trim()) {
      setFormError("Vui lòng nhập Khách hàng, Số điện thoại, Dòng máy và Mô tả lỗi.");
      return;
    }

    const parsedCost = Number(estimatedCost.replace(/[^\d]/g, "")) || 0;
    const newTicket: RepairTicket = {
      id: `t-${Date.now()}`,
      code: `SC-2026-${String(431 + tickets.length).padStart(4, "0")}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deviceModel: deviceModel.trim(),
      serialOrImei: serialOrImei.trim().toUpperCase() || "CHUA-NHAP-SN",
      issueSummary: issueSummary.trim(),
      branchName,
      technician: "Chưa phân công",
      stage: "INTAKE",
      priority,
      slaRemainingLabel: priority === "URGENT" ? "Còn 2h 00m" : "Còn 6h 00m",
      estimatedCost: parsedCost,
      createdAt: "17/12/2026 14:05",
      checklistNote: "Đã lập biên nhận tiếp nhận thiết bị tại quầy.",
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
    setCustomerName("");
    setCustomerPhone("");
    setDeviceModel("");
    setSerialOrImei("");
    setIssueSummary("");
    setPriority("NORMAL");
    setEstimatedCost("1200000");
    setShowIntakeModal(false);
  }

  return (
    <div className="space-y-4">
      {/* TOP KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Phiếu đang trên bảng
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">{stats.total} phiếu</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Từ tiếp nhận đến kiểm định QC
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đang sửa chữa tại trạm
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {stats.repairing} thiết bị
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            Cập nhật tiến độ trực tiếp trên Kanban
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Chờ kiểm định QC / Trả máy
          </div>
          <div className="text-2xl font-extrabold text-[#c84b11] mt-1.5">
            {stats.qcReady} thiết bị
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Kiểm tra 12 hạng mục &amp; bảo hành QR
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Cảnh báo quá hạn SLA
          </div>
          <div className="text-2xl font-extrabold text-red-600 mt-1.5">
            {stats.overdue} phiếu
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Cần ưu tiên xử lý hoặc điều phối KTV
          </div>
        </div>
      </div>

      {/* FILTER & NEW INTAKE BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm mã phiếu SC-..., SĐT, dòng máy, Serial..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
            />
          </div>

          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            {(
              [
                { id: "ALL", label: "Tất cả" },
                { id: "OVERDUE", label: "Quá hạn" },
                { id: "URGENT", label: "Khẩn" },
                { id: "NORMAL", label: "Tiêu chuẩn" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPriorityFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  priorityFilter === tab.id
                    ? "bg-white text-[#146c60] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowIntakeModal(true)}
          className="h-9 px-3.5 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
        >
          <Plus size={15} />
          Tiếp nhận thiết bị mới
        </button>
      </div>

      {/* MAIN AREA: KANBAN BOARD (8 COLS) + TICKET INSPECTOR (4 COLS) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* KANBAN 4 COLUMNS */}
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {STAGES.map((stage) => {
            const columnTickets = filteredTickets.filter((t) => t.stage === stage.id);
            return (
              <div
                key={stage.id}
                className={`bg-white border border-slate-200 border-t-4 ${stage.accentClass} rounded-xl p-3.5 shadow-2xs flex flex-col gap-3 min-h-[320px]`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                    <ClipboardList size={14} className="text-[#146c60]" />
                    {stage.title}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${stage.badgeClass}`}
                  >
                    {columnTickets.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {columnTickets.map((ticket) => {
                    const isSelected = selectedTicket?.id === ticket.id;
                    const nextStage = getNextStage(ticket.stage);

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => setSelectedTicketId(ticket.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isSelected
                            ? "bg-teal-50/40 border-[#146c60] ring-2 ring-[#146c60]/15"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-extrabold text-[#146c60]">
                            #{ticket.code}
                          </span>
                          <span
                            className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md ${
                              ticket.priority === "OVERDUE"
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : ticket.priority === "URGENT"
                                  ? "bg-amber-50 text-[#c84b11] border border-amber-200"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {ticket.slaRemainingLabel}
                          </span>
                        </div>

                        <div>
                          <div className="text-xs font-extrabold text-slate-900">
                            {ticket.deviceModel}
                          </div>
                          <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                            {ticket.issueSummary}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                          <span className="truncate max-w-[130px] font-medium text-slate-700">
                            {ticket.customerName}
                          </span>
                          <span className="font-bold text-slate-900">
                            {formatVnd(ticket.estimatedCost)}
                          </span>
                        </div>

                        <div
                          className="flex items-center justify-between gap-2 pt-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[10.5px] text-slate-500 truncate">
                            KTV: <strong className="text-slate-700">{ticket.technician}</strong>
                          </span>

                          {nextStage ? (
                            <button
                              type="button"
                              onClick={() => handleMoveStage(ticket.id, nextStage)}
                              className="px-2 py-1 rounded-md bg-slate-100 hover:bg-[#146c60] hover:text-white text-[10.5px] font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                            >
                              <span>Chuyển bước</span>
                              <ArrowRight size={11} />
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700">
                              <CheckCircle2 size={12} /> Sẵn sàng trả
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {columnTickets.length === 0 && (
                    <div className="h-28 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-[11px] text-slate-400">
                      Không có phiếu ở bước này
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* TICKET DETAIL & STAGE CONTROL PANEL */}
        {selectedTicket && (
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="font-mono text-xs font-extrabold text-[#146c60]">
                  #{selectedTicket.code}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedTicket.deviceModel}
                </h3>
              </div>

              <span className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-[11px] font-bold text-[#146c60] whitespace-nowrap">
                {getStageTitle(selectedTicket.stage)}
              </span>
            </div>

            {selectedTicket.priority === "OVERDUE" && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-800">
                <AlertTriangle size={15} className="text-red-600 shrink-0 mt-0.5" />
                <span>
                  Phiếu đang <strong>{selectedTicket.slaRemainingLabel.toLowerCase()}</strong>. Cần
                  cập nhật tiến độ sửa chữa hoặc thông báo khách hàng ngay.
                </span>
              </div>
            )}

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <User size={14} className="text-[#146c60] shrink-0" />
                <span>
                  Khách hàng:{" "}
                  <strong className="text-slate-900">{selectedTicket.customerName}</strong> (
                  {selectedTicket.customerPhone})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Cpu size={14} className="text-slate-500 shrink-0" />
                <span>
                  Serial / IMEI:{" "}
                  <strong className="font-mono text-slate-800">
                    {selectedTicket.serialOrImei}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 size={14} className="text-[#c84b11] shrink-0" />
                <span>{selectedTicket.branchName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-slate-500 shrink-0" />
                <span>Tiếp nhận: {selectedTicket.createdAt}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Smartphone size={14} className="text-[#146c60]" />
                Tình trạng &amp; yêu cầu sửa chữa
              </div>
              <p className="text-slate-700 leading-relaxed">{selectedTicket.issueSummary}</p>
              <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/70">
                Biên bản tiếp nhận: {selectedTicket.checklistNote}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-teal-50/50 border border-teal-200/80 text-xs">
              <span className="font-semibold text-slate-700">Báo giá dự kiến</span>
              <span className="text-sm font-extrabold text-[#146c60]">
                {formatVnd(selectedTicket.estimatedCost)}
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Cập nhật trạng thái quy trình
              </label>
              <select
                value={selectedTicket.stage}
                onChange={(e) =>
                  handleMoveStage(selectedTicket.id, e.target.value as TicketStage)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:border-[#146c60] outline-none cursor-pointer"
              >
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Wrench size={13} className="text-[#146c60]" /> KTV: {selectedTicket.technician}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <ShieldCheck size={13} /> Tem QR đã gán
              </span>
            </div>
          </div>
        )}
      </div>

      {/* MODAL TIẾP NHẬN THIẾT BỊ MỚI */}
      {showIntakeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Tiếp nhận thiết bị &amp; lập phiếu sửa chữa
              </h3>
              <button
                type="button"
                onClick={() => setShowIntakeModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mb-3 p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs font-semibold text-[#9a3412]">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateIntakeTicket} className="space-y-3 text-xs" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tên khách hàng *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="VD: Nguyễn Văn Nam"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số điện thoại *</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Dòng thiết bị *</label>
                  <input
                    type="text"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    placeholder="VD: iPhone 14 Plus / MacBook Pro"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Serial / IMEI</label>
                  <input
                    type="text"
                    value={serialOrImei}
                    onChange={(e) => setSerialOrImei(e.target.value)}
                    placeholder="Nhập Serial hoặc IMEI"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mô tả lỗi / yêu cầu *</label>
                <input
                  type="text"
                  value={issueSummary}
                  onChange={(e) => setIssueSummary(e.target.value)}
                  placeholder="VD: Thay pin, vệ sinh máy, kiểm tra sạc..."
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Chi nhánh</label>
                  <select
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    <option value="Chi nhánh Hà Đông">Chi nhánh Hà Đông</option>
                    <option value="Chi nhánh Cầu Giấy (Master Hub)">
                      Chi nhánh Cầu Giấy
                    </option>
                    <option value="Chi nhánh Đống Đa">Chi nhánh Đống Đa</option>
                    <option value="Chi nhánh Thanh Xuân">Chi nhánh Thanh Xuân</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mức độ SLA</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    <option value="NORMAL">Tiêu chuẩn</option>
                    <option value="URGENT">Khẩn</option>
                    <option value="OVERDUE">Quá hạn</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Báo giá (VNĐ)</label>
                  <input
                    type="text"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowIntakeModal(false)}
                  className="h-9 px-4 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#10584e] font-bold text-white cursor-pointer"
                >
                  Tạo phiếu lên Kanban
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
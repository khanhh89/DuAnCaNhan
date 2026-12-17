import { FormEvent, useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Plus,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  User,
  Wrench,
  X,
} from "lucide-react";

type WarrantyStatus = "ACTIVE" | "CLAIMING" | "EXPIRED";

interface JourneyEvent {
  date: string;
  title: string;
  branch: string;
  actor: string;
  note: string;
  tone: "teal" | "orange" | "sky" | "slate";
}

interface WarrantyRecord {
  id: string;
  warrantyCode: string;
  ticketCode: string;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  serialOrImei: string;
  serviceDone: string;
  branchName: string;
  status: WarrantyStatus;
  activatedAt: string;
  expiresAt: string;
  monthsRemaining: number;
  claimCount: number;
  journey: JourneyEvent[];
}

const INITIAL_WARRANTIES: WarrantyRecord[] = [
  {
    id: "w-1",
    warrantyCode: "BH-2026-0891",
    ticketCode: "SC-2026-0412",
    customerName: "Nguyễn Minh Tuấn",
    customerPhone: "0987 654 321",
    deviceModel: "MacBook Pro M2 14\"",
    serialOrImei: "FVFX9012QWER",
    serviceDone: "Thay pin chính hãng & vệ sinh keo tản nhiệt",
    branchName: "Chi nhánh Hà Đông",
    status: "ACTIVE",
    activatedAt: "15/12/2026",
    expiresAt: "15/12/2027",
    monthsRemaining: 12,
    claimCount: 0,
    journey: [
      {
        date: "15/12/2026 17:10",
        title: "Kích hoạt bảo hành điện tử 12 tháng (Tem QR)",
        branch: "Chi nhánh Hà Đông",
        actor: "Hệ thống RepairHub",
        note: "Đã gắn mã BH-2026-0891 vào hồ sơ khách hàng & hóa đơn VietQR.",
        tone: "teal",
      },
      {
        date: "15/12/2026 16:30",
        title: "Hoàn tất kiểm định QC 12 hạng mục",
        branch: "Chi nhánh Hà Đông",
        actor: "KTV Văn Minh",
        note: "Pin sạc đủ 100%, chu kỳ 1, nhiệt độ CPU ổn định.",
        tone: "sky",
      },
      {
        date: "15/12/2026 14:00",
        title: "Thay cụm pin zin MacBook Pro M2 14\" (BAT-MBP-M2-14)",
        branch: "Chi nhánh Hà Đông",
        actor: "KTV Văn Minh",
        note: "Khách đã xem camera trực tiếp quy trình lắp đặt.",
        tone: "teal",
      },
      {
        date: "15/12/2026 10:20",
        title: "Tiếp nhận thiết bị & lập biên nhận #SC-2026-0412",
        branch: "Chi nhánh Hà Đông",
        actor: "Lễ tân Mai Linh",
        note: "Ngoại quan nguyên vẹn, pin báo bảo trì (Service Recommended).",
        tone: "slate",
      },
    ],
  },
  {
    id: "w-2",
    warrantyCode: "BH-2026-0744",
    ticketCode: "SC-2026-0289",
    customerName: "Nguyễn Minh Tuấn",
    customerPhone: "0987 654 321",
    deviceModel: "iPhone 15 Pro Max",
    serialOrImei: "354819204419888",
    serviceDone: "Thay kính lưng & ép kính mặt trước",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    status: "CLAIMING",
    activatedAt: "22/10/2026",
    expiresAt: "22/04/2027",
    monthsRemaining: 4,
    claimCount: 1,
    journey: [
      {
        date: "17/12/2026 09:40",
        title: "Tiếp nhận yêu cầu bảo hành lại (Hở nhẹ mép kính)",
        branch: "Chi nhánh Cầu Giấy (Master Hub)",
        actor: "KTV Quốc Tuấn",
        note: "Đủ điều kiện bảo hành miễn phí, không có dấu hiệu rơi vỡ mới.",
        tone: "orange",
      },
      {
        date: "22/10/2026 18:00",
        title: "Kích hoạt bảo hành điện tử 6 tháng",
        branch: "Chi nhánh Cầu Giấy (Master Hub)",
        actor: "Hệ thống RepairHub",
        note: "Gắn tem bảo hành điện tử toàn chuỗi.",
        tone: "teal",
      },
    ],
  },
  {
    id: "w-3",
    warrantyCode: "BH-2026-0612",
    ticketCode: "SC-2026-0398",
    customerName: "Lê Hoàng Long",
    customerPhone: "0968 221 104",
    deviceModel: "Samsung Galaxy S24 Ultra",
    serialOrImei: "R58W309KLMN",
    serviceDone: "Thay cụm chân sạc USB-C",
    branchName: "Chi nhánh Đống Đa",
    status: "ACTIVE",
    activatedAt: "11/12/2026",
    expiresAt: "11/06/2027",
    monthsRemaining: 6,
    claimCount: 0,
    journey: [
      {
        date: "11/12/2026 15:45",
        title: "Kích hoạt bảo hành điện tử 6 tháng",
        branch: "Chi nhánh Đống Đa",
        actor: "Hệ thống RepairHub",
        note: "Đã kiểm tra sạc nhanh 45W hoạt động ổn định.",
        tone: "teal",
      },
    ],
  },
  {
    id: "w-4",
    warrantyCode: "BH-2025-0190",
    ticketCode: "SC-2025-0115",
    customerName: "Trần Văn Bình",
    customerPhone: "0915 776 320",
    deviceModel: "iPhone 13",
    serialOrImei: "352910083412009",
    serviceDone: "Thay màn hình OLED iPhone 13 chính hãng",
    branchName: "Chi nhánh Thanh Xuân",
    status: "EXPIRED",
    activatedAt: "10/11/2025",
    expiresAt: "10/11/2026",
    monthsRemaining: 0,
    claimCount: 0,
    journey: [
      {
        date: "10/11/2026 00:00",
        title: "Hết hạn bảo hành điện tử",
        branch: "Hệ thống RepairHub",
        actor: "Auto Scheduler",
        note: "Kết thúc thời hạn bảo hành 12 tháng tiêu chuẩn.",
        tone: "slate",
      },
      {
        date: "10/11/2025 14:20",
        title: "Kích hoạt bảo hành điện tử 12 tháng",
        branch: "Chi nhánh Thanh Xuân",
        actor: "Hệ thống RepairHub",
        note: "Ghi nhận thay màn hình OLED chính hãng.",
        tone: "teal",
      },
    ],
  },
];

function renderStatusBadge(status: WarrantyStatus) {
  if (status === "ACTIVE") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Còn bảo hành
      </span>
    );
  }
  if (status === "CLAIMING") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#c84b11] border border-amber-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#c84b11]" />
        Đang xử lý BH
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-300 whitespace-nowrap">
      Hết hạn
    </span>
  );
}

export default function WarrantyJourneyPage() {
  const [records, setRecords] = useState<WarrantyRecord[]>(INITIAL_WARRANTIES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_WARRANTIES[0].id);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | WarrantyStatus>("ALL");
  const [showClaimModal, setShowClaimModal] = useState(false);

  // Form tạo yêu cầu bảo hành / kích hoạt nhanh
  const [claimNote, setClaimNote] = useState("");
  const [claimBranch, setClaimBranch] = useState("Chi nhánh Hà Đông");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return records.filter((item) => {
      const matchStatus = statusFilter === "ALL" || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.warrantyCode.toLowerCase().includes(q) ||
        item.ticketCode.toLowerCase().includes(q) ||
        item.serialOrImei.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.customerPhone.replace(/\s+/g, "").includes(q.replace(/\s+/g, "")) ||
        item.deviceModel.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [records, keyword, statusFilter]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) ?? filteredRecords[0] ?? records[0],
    [records, selectedId, filteredRecords],
  );

  const summary = useMemo(() => {
    const active = records.filter((r) => r.status === "ACTIVE").length;
    const claiming = records.filter((r) => r.status === "CLAIMING").length;
    const expired = records.filter((r) => r.status === "EXPIRED").length;
    return { total: records.length, active, claiming, expired };
  }, [records]);

  function handleOpenClaimModal() {
    setFormError(null);
    setClaimNote("");
    if (selectedRecord) setClaimBranch(selectedRecord.branchName);
    setShowClaimModal(true);
  }

  function handleSubmitClaim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedRecord) return;
    if (!claimNote.trim()) {
      setFormError("Vui lòng nhập mô tả lỗi / lý do yêu cầu bảo hành.");
      return;
    }

    const newEvent: JourneyEvent = {
      date: "17/12/2026 14:15",
      title: "Tiếp nhận yêu cầu bảo hành điện tử",
      branch: claimBranch,
      actor: "Nhân viên nội bộ",
      note: claimNote.trim(),
      tone: "orange",
    };

    setRecords((prev) =>
      prev.map((item) =>
        item.id === selectedRecord.id
          ? {
              ...item,
              status: "CLAIMING",
              claimCount: item.claimCount + 1,
              journey: [newEvent, ...item.journey],
            }
          : item,
      ),
    );
    setShowClaimModal(false);
  }

  function handleCompleteClaim(recordId: string) {
    const doneEvent: JourneyEvent = {
      date: "17/12/2026 14:30",
      title: "Hoàn tất bảo hành & bàn giao lại thiết bị",
      branch: selectedRecord?.branchName ?? "Hệ thống RepairHub",
      actor: "Kỹ thuật viên trực trạm",
      note: "Đã kiểm tra QC đạt chuẩn, khôi phục trạng thái còn bảo hành.",
      tone: "teal",
    };

    setRecords((prev) =>
      prev.map((item) =>
        item.id === recordId
          ? {
              ...item,
              status: "ACTIVE",
              journey: [doneEvent, ...item.journey],
            }
          : item,
      ),
    );
  }

  return (
    <div className="space-y-4">
      {/* KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng tem bảo hành điện tử
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.total} hồ sơ
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Liên thông toàn bộ 4 trạm Hà Nội
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đang còn hiệu lực
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {summary.active} thiết bị
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            Tra cứu qua mã QR &amp; Serial/IMEI
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đang xử lý bảo hành lại
          </div>
          <div className="text-2xl font-extrabold text-[#c84b11] mt-1.5">
            {summary.claiming} yêu cầu
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Ưu tiên xử lý SLA trong 24 giờ
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tỷ lệ bảo hành lại (Rework)
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">1.45%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Ngưỡng an toàn toàn chuỗi &lt; 3%
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-80">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm mã BH, mã phiếu SC, Serial/IMEI, SĐT..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
            />
          </div>

          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            {(
              [
                { id: "ALL", label: "Tất cả" },
                { id: "ACTIVE", label: "Còn BH" },
                { id: "CLAIMING", label: "Đang xử lý BH" },
                { id: "EXPIRED", label: "Hết hạn" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === tab.id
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
          onClick={handleOpenClaimModal}
          disabled={!selectedRecord || selectedRecord.status === "EXPIRED"}
          className="h-9 px-3.5 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed shadow-2xs"
        >
          <Plus size={15} />
          Tạo yêu cầu bảo hành
        </button>
      </div>

      {/* MAIN GRID: WARRANTY TABLE (7 COLS) + DEVICE JOURNEY TIMELINE (5 COLS) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* TABLE */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <ShieldCheck size={15} className="text-[#146c60]" />
              Danh sách tem bảo hành điện tử
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredRecords.length} hồ sơ
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Mã BH / Phiếu gốc</th>
                  <th className="py-3 px-3">Thiết bị &amp; Khách hàng</th>
                  <th className="py-3 px-3">Hạn bảo hành</th>
                  <th className="py-3 px-4 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => {
                  const isSelected = selectedRecord?.id === record.id;
                  return (
                    <tr
                      key={record.id}
                      onClick={() => setSelectedId(record.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-teal-50/50" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-extrabold text-[#146c60]">
                          {record.warrantyCode}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          #{record.ticketCode}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-900">{record.deviceModel}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {record.customerName} •{" "}
                          <span className="font-mono">{record.serialOrImei}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-800">{record.expiresAt}</div>
                        <div className="text-[11px] text-slate-500">
                          {record.monthsRemaining > 0
                            ? `Còn ${record.monthsRemaining} tháng`
                            : "Đã hết hạn"}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {renderStatusBadge(record.status)}
                      </td>
                    </tr>
                  );
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-slate-500">
                      Không tìm thấy hồ sơ bảo hành phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DEVICE JOURNEY PANEL */}
        {selectedRecord && (
          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-[#146c60]">
                  <QrCode size={14} />
                  {selectedRecord.warrantyCode}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedRecord.deviceModel}
                </h3>
              </div>
              {renderStatusBadge(selectedRecord.status)}
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <User size={14} className="text-[#146c60] shrink-0" />
                <span>
                  Khách hàng:{" "}
                  <strong className="text-slate-900">{selectedRecord.customerName}</strong> (
                  {selectedRecord.customerPhone})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Cpu size={14} className="text-slate-500 shrink-0" />
                <span>
                  Serial / IMEI:{" "}
                  <strong className="font-mono text-slate-800">
                    {selectedRecord.serialOrImei}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Smartphone size={14} className="text-[#c84b11] shrink-0" />
                <span>Hạng mục: {selectedRecord.serviceDone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 size={14} className="text-slate-500 shrink-0" />
                <span>{selectedRecord.branchName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-slate-500 shrink-0" />
                <span>
                  Hiệu lực: <strong>{selectedRecord.activatedAt}</strong> →{" "}
                  <strong>{selectedRecord.expiresAt}</strong>
                </span>
              </div>
            </div>

            {selectedRecord.status === "CLAIMING" && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#9a3412]">
                  <ShieldAlert size={15} className="text-[#c84b11] shrink-0" />
                  Đang mở phiếu bảo hành lại
                </span>
                <button
                  type="button"
                  onClick={() => handleCompleteClaim(selectedRecord.id)}
                  className="px-2.5 py-1 rounded-lg bg-[#146c60] hover:bg-[#10584e] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <CheckCircle2 size={12} /> Hoàn tất BH
                </button>
              </div>
            )}

            {/* TIMELINE */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Clock size={14} className="text-[#146c60]" />
                Hành trình thiết bị (Device Journey)
              </div>

              <div className="relative pl-4 space-y-3.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-slate-200">
                {selectedRecord.journey.map((ev, idx) => (
                  <div key={`${ev.date}-${idx}`} className="relative text-xs">
                    <span
                      className={`absolute -left-[16px] top-1 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                        ev.tone === "teal"
                          ? "bg-[#146c60]"
                          : ev.tone === "orange"
                            ? "bg-[#c84b11]"
                            : ev.tone === "sky"
                              ? "bg-sky-500"
                              : "bg-slate-400"
                      }`}
                    />
                    <div className="text-[10.5px] font-mono font-bold text-slate-400">
                      {ev.date} • {ev.branch}
                    </div>
                    <div className="font-bold text-slate-900 mt-0.5">{ev.title}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      {ev.note}
                    </div>
                    <div className="text-[10.5px] text-slate-400 mt-0.5 inline-flex items-center gap-1">
                      <Wrench size={11} /> {ev.actor}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL TẠO YÊU CẦU BẢO HÀNH */}
      {showClaimModal && selectedRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Tạo yêu cầu bảo hành cho {selectedRecord.warrantyCode}
              </h3>
              <button
                type="button"
                onClick={() => setShowClaimModal(false)}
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

            <form onSubmit={handleSubmitClaim} className="space-y-3.5 text-xs" noValidate>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Chi nhánh tiếp nhận BH</label>
                <select
                  value={claimBranch}
                  onChange={(e) => setClaimBranch(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                >
                  <option value="Chi nhánh Hà Đông">Chi nhánh Hà Đông</option>
                  <option value="Chi nhánh Cầu Giấy (Master Hub)">
                    Chi nhánh Cầu Giấy (Master Hub)
                  </option>
                  <option value="Chi nhánh Đống Đa">Chi nhánh Đống Đa</option>
                  <option value="Chi nhánh Thanh Xuân">Chi nhánh Thanh Xuân</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Mô tả lỗi / tình trạng bảo hành *
                </label>
                <textarea
                  rows={3}
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder="VD: Màn hình xuất hiện sọc mờ, pin tụt nhanh bất thường..."
                  className="w-full p-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowClaimModal(false)}
                  className="h-9 px-4 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] font-bold text-white cursor-pointer"
                >
                  Mở phiếu bảo hành
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
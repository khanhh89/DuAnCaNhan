import { FormEvent, useMemo, useState } from "react";
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  Users,
  Wrench,
  X,
} from "lucide-react";

type BranchStatus = "ACTIVE" | "SLA_WARNING" | "MAINTENANCE";

interface BranchItem {
  id: string;
  code: string;
  name: string;
  tier: "MASTER_HUB" | "BRANCH";
  address: string;
  district: string;
  phone: string;
  hours: string;
  manager: string;
  status: BranchStatus;
  slaRate: number;
  reworkRate: number;
  activeTickets: number;
  activeTechs: number;
  techLoadPct: number;
  lowStockSku: number;
  monthlyRevenue: number;
}

const INITIAL_BRANCHES: BranchItem[] = [
  {
    id: "br-hd",
    code: "CN-HD-01",
    name: "Chi nhánh Hà Đông",
    tier: "BRANCH",
    address: "124 Nguyễn Trãi, Hà Đông, Hà Nội",
    district: "Hà Đông",
    phone: "024 3854 6868",
    hours: "08:00 - 21:00",
    manager: "Trần Minh Đức",
    status: "ACTIVE",
    slaRate: 96.2,
    reworkRate: 1.1,
    activeTickets: 38,
    activeTechs: 7,
    techLoadPct: 64,
    lowStockSku: 1,
    monthlyRevenue: 438000000,
  },
  {
    id: "br-cg",
    code: "HUB-CG-02",
    name: "Chi nhánh Cầu Giấy (Master Hub)",
    tier: "MASTER_HUB",
    address: "85 Cầu Giấy, Quan Hoa, Cầu Giấy, Hà Nội",
    district: "Cầu Giấy",
    phone: "024 3768 6868",
    hours: "08:00 - 21:00",
    manager: "Lê Thu Hà",
    status: "ACTIVE",
    slaRate: 95.8,
    reworkRate: 1.6,
    activeTickets: 54,
    activeTechs: 9,
    techLoadPct: 74,
    lowStockSku: 2,
    monthlyRevenue: 486500000,
  },
  {
    id: "br-dd",
    code: "CN-DD-03",
    name: "Chi nhánh Đống Đa",
    tier: "BRANCH",
    address: "212 Tây Sơn, Trung Liệt, Đống Đa, Hà Nội",
    district: "Đống Đa",
    phone: "024 3563 6868",
    hours: "08:00 - 21:00",
    manager: "Phạm Quang Huy",
    status: "ACTIVE",
    slaRate: 94.8,
    reworkRate: 1.5,
    activeTickets: 26,
    activeTechs: 5,
    techLoadPct: 61,
    lowStockSku: 0,
    monthlyRevenue: 204000000,
  },
  {
    id: "br-tx",
    code: "CN-TX-04",
    name: "Chi nhánh Thanh Xuân",
    tier: "BRANCH",
    address: "90 Nguyễn Tuân, Thanh Xuân Trung, Thanh Xuân, Hà Nội",
    district: "Thanh Xuân",
    phone: "024 3558 6868",
    hours: "08:30 - 20:30",
    manager: "Nguyễn Hoàng Nam",
    status: "SLA_WARNING",
    slaRate: 93.5,
    reworkRate: 1.9,
    activeTickets: 16,
    activeTechs: 3,
    techLoadPct: 86,
    lowStockSku: 1,
    monthlyRevenue: 120000000,
  },
];

function formatVnd(amount: number) {
  return amount.toLocaleString("vi-VN") + " đ";
}

function renderStatusBadge(status: BranchStatus) {
  if (status === "ACTIVE") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Đang hoạt động
      </span>
    );
  }
  if (status === "SLA_WARNING") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#c84b11] border border-amber-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#c84b11]" />
        Cảnh báo SLA
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-300 whitespace-nowrap">
      Tạm ngưng
    </span>
  );
}

export default function BranchManagementPage() {
  const [branches, setBranches] = useState<BranchItem[]>(INITIAL_BRANCHES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_BRANCHES[0].id);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | BranchStatus>("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form tạo chi nhánh / trạm mới
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newTier, setNewTier] = useState<"BRANCH" | "MASTER_HUB">("BRANCH");
  const [newDistrict, setNewDistrict] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newManager, setNewManager] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredBranches = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return branches.filter((b) => {
      const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
      const matchQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.manager.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [branches, keyword, statusFilter]);

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === selectedId) ?? filteredBranches[0] ?? branches[0],
    [branches, selectedId, filteredBranches],
  );

  const summary = useMemo(() => {
    const total = branches.length;
    const active = branches.filter((b) => b.status === "ACTIVE").length;
    const totalTickets = branches.reduce((acc, b) => acc + b.activeTickets, 0);
    const totalTechs = branches.reduce((acc, b) => acc + b.activeTechs, 0);
    const avgSla =
      total > 0
        ? (branches.reduce((acc, b) => acc + b.slaRate, 0) / total).toFixed(1)
        : "0.0";
    return { total, active, totalTickets, totalTechs, avgSla };
  }, [branches]);

  function handleToggleStatus(id: string) {
    setBranches((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: BranchStatus =
          item.status === "MAINTENANCE" ? "ACTIVE" : "MAINTENANCE";
        return { ...item, status: nextStatus };
      }),
    );
  }

  function handleCreateBranch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!newName.trim() || !newCode.trim() || !newAddress.trim()) {
      setFormError("Vui lòng nhập đầy đủ Tên chi nhánh, Mã trạm và Địa chỉ.");
      return;
    }

    const created: BranchItem = {
      id: `br-${Date.now()}`,
      code: newCode.trim().toUpperCase(),
      name: newName.trim(),
      tier: newTier,
      address: newAddress.trim(),
      district: newDistrict.trim() || "Hà Nội",
      phone: newPhone.trim() || "1900 6868",
      hours: "08:00 - 21:00",
      manager: newManager.trim() || "Đang phân công",
      status: "ACTIVE",
      slaRate: 96.0,
      reworkRate: 1.0,
      activeTickets: 0,
      activeTechs: 2,
      techLoadPct: 0,
      lowStockSku: 0,
      monthlyRevenue: 0,
    };

    setBranches((prev) => [...prev, created]);
    setSelectedId(created.id);
    setNewName("");
    setNewCode("");
    setNewTier("BRANCH");
    setNewDistrict("");
    setNewAddress("");
    setNewPhone("");
    setNewManager("");
    setShowCreateModal(false);
  }

  return (
    <div className="space-y-4">
      {/* TOP SUMMARY STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng số chi nhánh &amp; trạm
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.total} trạm
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            {summary.active} trạm đang vận hành ổn định
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Phiếu sửa chữa đang mở
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.totalTickets} phiếu
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Phân bổ đồng bộ trên toàn hệ thống
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Nhân sự kỹ thuật trực trạm
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.totalTechs} KTV
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Bao gồm 1 Master Hub điều phối kho
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            SLA trung bình chuỗi
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {summary.avgSla}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Ngưỡng cam kết toàn chuỗi: ≥ 95.0%
          </div>
        </div>
      </div>

      {/* FILTER & ACTION BAR */}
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
              placeholder="Tìm tên trạm, mã trạm, địa chỉ, quản lý..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
            />
          </div>

          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            {(
              [
                { id: "ALL", label: "Tất cả" },
                { id: "ACTIVE", label: "Hoạt động" },
                { id: "SLA_WARNING", label: "Cảnh báo SLA" },
                { id: "MAINTENANCE", label: "Tạm ngưng" },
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
          onClick={() => setShowCreateModal(true)}
          className="h-9 px-3.5 rounded-lg bg-[#146c60] hover:bg-[#10584e] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
        >
          <Plus size={15} />
          Thêm chi nhánh / trạm
        </button>
      </div>

      {/* MAIN GRID: TABLE (8 COLS) + DETAIL PANEL (4 COLS) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* TABLE */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Building2 size={15} className="text-[#146c60]" />
              Danh sách chi nhánh &amp; trạm sửa chữa
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredBranches.length} kết quả
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Chi nhánh / Trạm</th>
                  <th className="py-3 px-3">Quản lý &amp; KTV</th>
                  <th className="py-3 px-3 text-right">SLA</th>
                  <th className="py-3 px-3 text-right">Tải KTV</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBranches.map((branch) => {
                  const isSelected = selectedBranch?.id === branch.id;
                  return (
                    <tr
                      key={branch.id}
                      onClick={() => setSelectedId(branch.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-teal-50/50" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-900">{branch.name}</span>
                          {branch.tier === "MASTER_HUB" && (
                            <span className="px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-[10px] font-extrabold text-[#146c60]">
                              MASTER HUB
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          <strong className="font-mono text-slate-700">{branch.code}</strong> •{" "}
                          {branch.address}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-800">{branch.manager}</div>
                        <div className="text-[11px] text-slate-500">
                          {branch.activeTechs} KTV • {branch.activeTickets} phiếu mở
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right font-extrabold text-slate-800">
                        {branch.slaRate}%
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <span
                          className={`font-bold ${
                            branch.techLoadPct >= 85 ? "text-[#c84b11]" : "text-slate-700"
                          }`}
                        >
                          {branch.techLoadPct}%
                        </span>
                      </td>

                      <td className="py-3.5 px-3">{renderStatusBadge(branch.status)}</td>

                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(branch.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-[#146c60] hover:text-[#146c60] text-[11px] font-bold text-slate-700 cursor-pointer transition-colors"
                        >
                          {branch.status === "MAINTENANCE" ? "Mở lại" : "Tạm ngưng"}
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredBranches.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                      Không tìm thấy chi nhánh hoặc trạm phù hợp với bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DETAIL INSPECTOR PANEL */}
        {selectedBranch && (
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#146c60]">
                  {selectedBranch.code}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedBranch.name}
                </h3>
              </div>
              {renderStatusBadge(selectedBranch.status)}
            </div>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <MapPin size={15} className="text-[#146c60] shrink-0 mt-0.5" />
                <span>{selectedBranch.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={15} className="text-[#c84b11] shrink-0" />
                <span>Hotline trạm: {selectedBranch.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={15} className="text-slate-500 shrink-0" />
                <span>Giờ mở cửa: {selectedBranch.hours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={15} className="text-slate-500 shrink-0" />
                <span>
                  Trưởng trạm: <strong className="text-slate-800">{selectedBranch.manager}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10.5px] text-slate-500 font-semibold">Doanh thu tháng</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {formatVnd(selectedBranch.monthlyRevenue)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10.5px] text-slate-500 font-semibold">
                  Tỷ lệ bảo hành lại
                </div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {selectedBranch.reworkRate}%
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 inline-flex items-center gap-1.5">
                  <Wrench size={14} className="text-[#146c60]" />
                  Phiếu đang xử lý tại trạm
                </span>
                <strong className="text-slate-900">{selectedBranch.activeTickets} phiếu</strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600 inline-flex items-center gap-1.5">
                  <Activity size={14} className="text-[#c84b11]" />
                  Tải công việc kỹ thuật viên
                </span>
                <strong
                  className={
                    selectedBranch.techLoadPct >= 85 ? "text-[#c84b11]" : "text-slate-900"
                  }
                >
                  {selectedBranch.techLoadPct}% ({selectedBranch.activeTechs} KTV)
                </strong>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600 inline-flex items-center gap-1.5">
                  <Package size={14} className="text-sky-600" />
                  SKU linh kiện sắp hết
                </span>
                <strong className="text-slate-900">{selectedBranch.lowStockSku} mã</strong>
              </div>
            </div>

            {selectedBranch.status === "SLA_WARNING" && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11.5px] text-[#9a3412]">
                <ShieldAlert size={15} className="text-[#c84b11] shrink-0 mt-0.5" />
                <span>
                  Tải KTV đang ở mức cao (&gt;85%). Nên điều phối bớt phiếu mới sang trạm lân cận
                  hoặc bổ sung KTV ca chiều.
                </span>
              </div>
            )}

            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedBranch.id)}
                className="flex-1 h-9 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer transition-colors"
              >
                {selectedBranch.status === "MAINTENANCE"
                  ? "Kích hoạt lại trạm"
                  : "Đưa trạm vào bảo trì"}
              </button>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 px-2">
                <CheckCircle2 size={14} /> Đồng bộ ERP
              </span>
            </div>
          </div>
        )}
      </div>

      {/* MODAL TẠO CHI NHÁNH / TRẠM MỚI */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Thêm chi nhánh / trạm sửa chữa mới
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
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

            <form onSubmit={handleCreateBranch} className="space-y-3.5 text-xs" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mã trạm *</label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="VD: CN-HM-05"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phân loại trạm</label>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value as "BRANCH" | "MASTER_HUB")}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    <option value="BRANCH">Chi nhánh tiêu chuẩn (BRANCH)</option>
                    <option value="MASTER_HUB">Trung tâm điều phối kho (MASTER_HUB)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên chi nhánh / trạm *</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="VD: Chi nhánh Hoàng Mai"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quận / Huyện</label>
                  <input
                    type="text"
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    placeholder="VD: Hoàng Mai"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số điện thoại trạm</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="VD: 024 3633 6868"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Địa chỉ chi tiết *</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="VD: 486 Giải Phóng, Hoàng Mai, Hà Nội"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Trưởng trạm phụ trách</label>
                <input
                  type="text"
                  value={newManager}
                  onChange={(e) => setNewManager(e.target.value)}
                  placeholder="VD: Vũ Văn Tuấn"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="h-9 px-4 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] font-bold text-white cursor-pointer"
                >
                  Lưu chi nhánh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
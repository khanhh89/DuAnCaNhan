import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Building2,
  Calendar,
  CreditCard,
  Mail,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";

type CustomerTier = "VIP" | "LOYAL" | "STANDARD";

interface RepairHistoryItem {
  ticketCode: string;
  device: string;
  issue: string;
  branch: string;
  date: string;
  status: "COMPLETED" | "IN_PROGRESS" | "WARRANTY";
  amount: number;
}

interface CustomerItem {
  id: string;
  code: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  tier: CustomerTier;
  branchName: string;
  totalVisits: number;
  totalSpent: number;
  loyaltyPoints: number;
  activeWarrantyCount: number;
  lastVisit: string;
  history: RepairHistoryItem[];
}

const TIER_META: Record<CustomerTier, { label: string; className: string }> = {
  VIP: {
    label: "VIP",
    className: "bg-amber-50 text-[#c84b11] border-amber-200",
  },
  LOYAL: {
    label: "Thân thiết",
    className: "bg-teal-50 text-[#146c60] border-teal-200",
  },
  STANDARD: {
    label: "Phổ thông",
    className: "bg-slate-100 text-slate-700 border-slate-300",
  },
};

const INITIAL_CUSTOMERS: CustomerItem[] = [
  {
    id: "cus-1",
    code: "KH-2026-0102",
    fullName: "Nguyễn Minh Tuấn",
    phone: "0987 654 321",
    email: "tuan.nm@gmail.com",
    address: "Mộ Lao, Hà Đông, Hà Nội",
    tier: "VIP",
    branchName: "Chi nhánh Hà Đông",
    totalVisits: 7,
    totalSpent: 18450000,
    loyaltyPoints: 1845,
    activeWarrantyCount: 2,
    lastVisit: "15/12/2026",
    history: [
      {
        ticketCode: "SC-2026-0412",
        device: "MacBook Pro M2 14\"",
        issue: "Thay pin chính hãng & vệ sinh keo tản nhiệt",
        branch: "Hà Đông",
        date: "15/12/2026",
        status: "COMPLETED",
        amount: 4450000,
      },
      {
        ticketCode: "SC-2026-0289",
        device: "iPhone 15 Pro Max",
        issue: "Thay kính lưng & ép kính mặt trước",
        branch: "Cầu Giấy",
        date: "22/10/2026",
        status: "WARRANTY",
        amount: 3200000,
      },
    ],
  },
  {
    id: "cus-2",
    code: "KH-2026-0118",
    fullName: "Trần Thị Lan Anh",
    phone: "0912 334 899",
    email: "lananh.tran@outlook.com",
    address: "Quan Hoa, Cầu Giấy, Hà Nội",
    tier: "LOYAL",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    totalVisits: 4,
    totalSpent: 7650000,
    loyaltyPoints: 765,
    activeWarrantyCount: 1,
    lastVisit: "17/12/2026",
    history: [
      {
        ticketCode: "SC-2026-0421",
        device: "iPhone 15 Pro",
        issue: "Sửa IC nguồn & kiểm tra màn hình",
        branch: "Cầu Giấy",
        date: "17/12/2026",
        status: "IN_PROGRESS",
        amount: 2800000,
      },
    ],
  },
  {
    id: "cus-3",
    code: "KH-2026-0145",
    fullName: "Lê Hoàng Long",
    phone: "0968 221 104",
    email: "long.lh@company.vn",
    address: "Trung Liệt, Đống Đa, Hà Nội",
    tier: "STANDARD",
    branchName: "Chi nhánh Đống Đa",
    totalVisits: 2,
    totalSpent: 2150000,
    loyaltyPoints: 215,
    activeWarrantyCount: 1,
    lastVisit: "11/12/2026",
    history: [
      {
        ticketCode: "SC-2026-0398",
        device: "Samsung Galaxy S24 Ultra",
        issue: "Thay cụm chân sạc Type-C",
        branch: "Đống Đa",
        date: "11/12/2026",
        status: "COMPLETED",
        amount: 850000,
      },
    ],
  },
  {
    id: "cus-4",
    code: "KH-2026-0160",
    fullName: "Phạm Gia Huy",
    phone: "0904 998 712",
    email: "huy.pg@gmail.com",
    address: "Nhân Chính, Thanh Xuân, Hà Nội",
    tier: "VIP",
    branchName: "Chi nhánh Thanh Xuân",
    totalVisits: 6,
    totalSpent: 15200000,
    loyaltyPoints: 1520,
    activeWarrantyCount: 2,
    lastVisit: "16/12/2026",
    history: [
      {
        ticketCode: "SC-2026-0418",
        device: "Laptop MacBook Air M1",
        issue: "Thay màn hình LCD Retina",
        branch: "Hà Đông",
        date: "16/12/2026",
        status: "IN_PROGRESS",
        amount: 6800000,
      },
    ],
  },
];

function formatVnd(amount: number) {
  return amount.toLocaleString("vi-VN") + " đ";
}

export default function CustomerDirectoryPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<CustomerItem[]>(INITIAL_CUSTOMERS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CUSTOMERS[0].id);
  const [keyword, setKeyword] = useState("");
  const [tierFilter, setTierFilter] = useState<"ALL" | CustomerTier>("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form thêm khách hàng
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [branchName, setBranchName] = useState("Chi nhánh Hà Đông");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredCustomers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return customers.filter((cus) => {
      const matchTier = tierFilter === "ALL" || cus.tier === tierFilter;
      const matchQuery =
        !q ||
        cus.fullName.toLowerCase().includes(q) ||
        cus.phone.replace(/\s+/g, "").includes(q.replace(/\s+/g, "")) ||
        cus.email.toLowerCase().includes(q) ||
        cus.code.toLowerCase().includes(q);
      return matchTier && matchQuery;
    });
  }, [customers, keyword, tierFilter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) ?? filteredCustomers[0] ?? customers[0],
    [customers, selectedId, filteredCustomers],
  );

  const summary = useMemo(() => {
    const total = customers.length;
    const vipCount = customers.filter((c) => c.tier === "VIP").length;
    const activeRepair = customers.filter((c) =>
      c.history.some((h) => h.status === "IN_PROGRESS"),
    ).length;
    const totalRevenue = customers.reduce((acc, c) => acc + c.totalSpent, 0);
    return { total, vipCount, activeRepair, totalRevenue };
  }, [customers]);

  function handleCreateCustomer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !phone.trim()) {
      setFormError("Vui lòng nhập Họ và tên cùng Số điện thoại khách hàng.");
      return;
    }

    const created: CustomerItem = {
      id: `cus-${Date.now()}`,
      code: `KH-2026-${String(customers.length + 161).padStart(4, "0")}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || "—",
      address: address.trim() || "Hà Nội",
      tier: "STANDARD",
      branchName,
      totalVisits: 0,
      totalSpent: 0,
      loyaltyPoints: 0,
      activeWarrantyCount: 0,
      lastVisit: "Hôm nay",
      history: [],
    };

    setCustomers((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setFullName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setShowCreateModal(false);
  }

  return (
    <div className="space-y-4">
      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng hồ sơ khách hàng
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.total} khách
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Đồng bộ lịch sử trên toàn chuỗi
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Khách hàng VIP
          </div>
          <div className="text-2xl font-extrabold text-[#c84b11] mt-1.5">
            {summary.vipCount} hồ sơ
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Ưu tiên tiếp nhận &amp; SLA rút gọn
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đang có máy sửa tại trạm
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {summary.activeRepair} khách
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            Theo dõi realtime qua QR Portal
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng chi tiêu tích lũy
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {formatVnd(summary.totalRevenue)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Bao gồm sửa chữa &amp; linh kiện chính hãng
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
              placeholder="Tìm tên, SĐT, email, mã KH..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
            />
          </div>

          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            {(
              [
                { id: "ALL", label: "Tất cả" },
                { id: "VIP", label: "VIP" },
                { id: "LOYAL", label: "Thân thiết" },
                { id: "STANDARD", label: "Phổ thông" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTierFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  tierFilter === tab.id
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
          <UserPlus size={15} />
          Thêm khách hàng
        </button>
      </div>

      {/* MAIN GRID: TABLE (8 COLS) + DETAIL PANEL (4 COLS) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* TABLE */}
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Users size={15} className="text-[#146c60]" />
              Danh bạ khách hàng &amp; CRM
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredCustomers.length} khách hàng
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Khách hàng</th>
                  <th className="py-3 px-3">Liên hệ</th>
                  <th className="py-3 px-3">Hạng</th>
                  <th className="py-3 px-3 text-right">Lượt sửa</th>
                  <th className="py-3 px-3 text-right">Tổng chi tiêu</th>
                  <th className="py-3 px-4 text-right">Gần nhất</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((cus) => {
                  const isSelected = selectedCustomer?.id === cus.id;
                  const tierMeta = TIER_META[cus.tier];
                  return (
                    <tr
                      key={cus.id}
                      onClick={() => setSelectedId(cus.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-teal-50/50" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-slate-900">{cus.fullName}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          <strong className="font-mono text-slate-600">{cus.code}</strong> •{" "}
                          {cus.branchName}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-800">{cus.phone}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[170px]">
                          {cus.email}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10.5px] font-bold ${tierMeta.className}`}
                        >
                          {tierMeta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right font-bold text-slate-700">
                        {cus.totalVisits}
                      </td>

                      <td className="py-3.5 px-3 text-right font-extrabold text-slate-900">
                        {formatVnd(cus.totalSpent)}
                      </td>

                      <td className="py-3.5 px-4 text-right text-slate-500">{cus.lastVisit}</td>
                    </tr>
                  );
                })}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                      Không tìm thấy hồ sơ khách hàng phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DETAIL PANEL */}
        {selectedCustomer && (
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#146c60]">
                  {selectedCustomer.code}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedCustomer.fullName}
                </h3>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                  TIER_META[selectedCustomer.tier].className
                }`}
              >
                <Award size={12} />
                {TIER_META[selectedCustomer.tier].label}
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#c84b11] shrink-0" />
                <span className="font-semibold text-slate-800">{selectedCustomer.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-slate-500 shrink-0" />
                <span>{selectedCustomer.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 size={14} className="text-[#146c60] shrink-0" />
                <span>{selectedCustomer.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-slate-500 shrink-0" />
                <span>Lần gần nhất: {selectedCustomer.lastVisit}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10.5px] text-slate-500 font-semibold flex items-center gap-1">
                  <CreditCard size={12} /> Điểm tích lũy
                </div>
                <div className="text-sm font-extrabold text-[#146c60] mt-0.5">
                  {selectedCustomer.loyaltyPoints} điểm
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10.5px] text-slate-500 font-semibold flex items-center gap-1">
                  <ShieldCheck size={12} /> Bảo hành còn hạn
                </div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {selectedCustomer.activeWarrantyCount} thiết bị
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Smartphone size={14} className="text-[#146c60]" />
                Lịch sử thiết bị &amp; sửa chữa
              </div>

              {selectedCustomer.history.length > 0 ? (
                <div className="space-y-2">
                  {selectedCustomer.history.map((item) => (
                    <div
                      key={item.ticketCode}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#146c60]">
                          #{item.ticketCode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.status === "IN_PROGRESS"
                              ? "bg-amber-50 text-[#c84b11] border border-amber-200"
                              : item.status === "WARRANTY"
                                ? "bg-sky-50 text-sky-700 border border-sky-200"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {item.status === "IN_PROGRESS"
                            ? "Đang sửa"
                            : item.status === "WARRANTY"
                              ? "Đang bảo hành"
                              : "Hoàn thành"}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">{item.device}</div>
                      <div className="text-[11px] text-slate-600">{item.issue}</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span>
                          Trạm {item.branch} • {item.date}
                        </span>
                        <strong className="text-slate-800">{formatVnd(item.amount)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
                  Khách hàng mới chưa có lịch sử sửa chữa.
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate("/staff/tiep-nhan")}
              className="w-full h-9 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Wrench size={14} />
              Tạo phiếu tiếp nhận mới
            </button>
          </div>
        )}
      </div>

      {/* MODAL THÊM KHÁCH HÀNG MỚI */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Thêm hồ sơ khách hàng mới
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

            <form onSubmit={handleCreateCustomer} className="space-y-3.5 text-xs" noValidate>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Trần Văn Bình"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số điện thoại *</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="khachhang@gmail.com"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Địa chỉ</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="VD: Cầu Giấy, Hà Nội"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Chi nhánh tiếp nhận</label>
                <select
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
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
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#10584e] font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> Lưu hồ sơ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
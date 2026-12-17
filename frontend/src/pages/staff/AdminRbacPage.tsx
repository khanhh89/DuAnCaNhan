import { FormEvent, useMemo, useState } from "react";
import {
  Building2,
  Check,
  KeyRound,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Unlock,
  UserCheck,
  Users,
  X,
} from "lucide-react";

type StaffRole = "ADMIN" | "MANAGER" | "RECEPTIONIST" | "TECHNICIAN";
type AccountStatus = "ACTIVE" | "LOCKED";

interface StaffMember {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  branchName: string;
  status: AccountStatus;
  lastActive: string;
}

interface PermissionRow {
  id: string;
  module: string;
  label: string;
  ADMIN: boolean;
  MANAGER: boolean;
  RECEPTIONIST: boolean;
  TECHNICIAN: boolean;
}

const ROLE_LABELS: Record<StaffRole, { label: string; className: string }> = {
  ADMIN: {
    label: "Super Admin",
    className: "bg-teal-50 text-[#146c60] border-teal-200",
  },
  MANAGER: {
    label: "Quản lý trạm",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  RECEPTIONIST: {
    label: "Lễ tân",
    className: "bg-amber-50 text-[#c84b11] border-amber-200",
  },
  TECHNICIAN: {
    label: "Kỹ thuật viên",
    className: "bg-slate-100 text-slate-700 border-slate-300",
  },
};

const BRANCH_OPTIONS = [
  "Toàn chuỗi (Master Hub)",
  "Chi nhánh Hà Đông",
  "Chi nhánh Cầu Giấy (Master Hub)",
  "Chi nhánh Đống Đa",
  "Chi nhánh Thanh Xuân",
];

const INITIAL_STAFF: StaffMember[] = [
  {
    id: "st-1",
    code: "NV-001",
    fullName: "Đào Xuân Khánh",
    email: "admin@repairhub.vn",
    phone: "0988 123 456",
    role: "ADMIN",
    branchName: "Toàn chuỗi (Master Hub)",
    status: "ACTIVE",
    lastActive: "Vừa xong",
  },
  {
    id: "st-2",
    code: "NV-014",
    fullName: "Trần Minh Đức",
    email: "duc.tm@repairhub.vn",
    phone: "0912 456 789",
    role: "MANAGER",
    branchName: "Chi nhánh Hà Đông",
    status: "ACTIVE",
    lastActive: "12 phút trước",
  },
  {
    id: "st-3",
    code: "NV-019",
    fullName: "Lê Thu Hà",
    email: "ha.lt@repairhub.vn",
    phone: "0977 889 900",
    role: "MANAGER",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    status: "ACTIVE",
    lastActive: "25 phút trước",
  },
  {
    id: "st-4",
    code: "NV-027",
    fullName: "Nguyễn Hoàng Nam",
    email: "nam.nh@repairhub.vn",
    phone: "0963 221 334",
    role: "TECHNICIAN",
    branchName: "Chi nhánh Đống Đa",
    status: "ACTIVE",
    lastActive: "1 giờ trước",
  },
  {
    id: "st-5",
    code: "NV-033",
    fullName: "Phạm Mai Linh",
    email: "linh.pm@repairhub.vn",
    phone: "0904 556 677",
    role: "RECEPTIONIST",
    branchName: "Chi nhánh Thanh Xuân",
    status: "ACTIVE",
    lastActive: "2 giờ trước",
  },
  {
    id: "st-6",
    code: "NV-041",
    fullName: "Vũ Quốc Tuấn",
    email: "tuan.vq@repairhub.vn",
    phone: "0936 778 899",
    role: "TECHNICIAN",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    status: "LOCKED",
    lastActive: "3 ngày trước",
  },
];

const INITIAL_PERMISSIONS: PermissionRow[] = [
  {
    id: "p-intake-create",
    module: "Tiếp nhận & CRM",
    label: "Tạo phiếu tiếp nhận & chụp ảnh 4 góc",
    ADMIN: true,
    MANAGER: true,
    RECEPTIONIST: true,
    TECHNICIAN: false,
  },
  {
    id: "p-crm-view",
    module: "Tiếp nhận & CRM",
    label: "Xem & cập nhật danh bạ khách hàng",
    ADMIN: true,
    MANAGER: true,
    RECEPTIONIST: true,
    TECHNICIAN: false,
  },
  {
    id: "p-workflow-edit",
    module: "Workflow & Kanban",
    label: "Nhận máy, cập nhật tiến độ sửa chữa & QC",
    ADMIN: true,
    MANAGER: true,
    RECEPTIONIST: false,
    TECHNICIAN: true,
  },
  {
    id: "p-quote-create",
    module: "Workflow & Kanban",
    label: "Lập báo giá linh kiện gửi khách duyệt",
    ADMIN: true,
    MANAGER: true,
    RECEPTIONIST: true,
    TECHNICIAN: true,
  },
  {
    id: "p-inventory-transfer",
    module: "Kho & Điều chuyển",
    label: "Tạo & duyệt phiếu xuất kho liên trạm",
    ADMIN: true,
    MANAGER: true,
    RECEPTIONIST: false,
    TECHNICIAN: false,
  },
  {
    id: "p-warranty-journey",
    module: "Bảo hành & QR",
    label: "Tra cứu hành trình thiết bị & kích hoạt bảo hành",
    ADMIN: true,
    MANAGER: true,
    RECEPTIONIST: true,
    TECHNICIAN: true,
  },
  {
    id: "p-branch-manage",
    module: "Chi nhánh & Trạm",
    label: "Thêm mới / tạm ngưng chi nhánh & trạm",
    ADMIN: true,
    MANAGER: false,
    RECEPTIONIST: false,
    TECHNICIAN: false,
  },
  {
    id: "p-rbac-edit",
    module: "Quản trị & Audit Log",
    label: "Chỉnh sửa phân quyền RBAC & xem Audit Log (F20)",
    ADMIN: true,
    MANAGER: false,
    RECEPTIONIST: false,
    TECHNICIAN: false,
  },
];

export default function AdminRbacPage() {
  const [activeTab, setActiveTab] = useState<"STAFF" | "MATRIX">("STAFF");
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [permissions, setPermissions] = useState<PermissionRow[]>(INITIAL_PERMISSIONS);

  const [keyword, setKeyword] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | StaffRole>("ALL");
  const [showAddModal, setShowAddModal] = useState(false);

  // Form thêm nhân sự
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StaffRole>("TECHNICIAN");
  const [branchName, setBranchName] = useState(BRANCH_OPTIONS[1]);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredStaff = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return staffList.filter((item) => {
      const matchRole = roleFilter === "ALL" || item.role === roleFilter;
      const matchQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.branchName.toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [staffList, keyword, roleFilter]);

  const summary = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.status === "ACTIVE").length;
    const locked = staffList.filter((s) => s.status === "LOCKED").length;
    const admins = staffList.filter((s) => s.role === "ADMIN" || s.role === "MANAGER").length;
    return { total, active, locked, admins };
  }, [staffList]);

  function handleToggleLock(id: string) {
    setStaffList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "ACTIVE" ? "LOCKED" : "ACTIVE" }
          : item,
      ),
    );
  }

  function handleChangeRole(id: string, nextRole: StaffRole) {
    setStaffList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, role: nextRole } : item)),
    );
  }

  function handleTogglePermission(permId: string, targetRole: StaffRole) {
    if (targetRole === "ADMIN") return; // Giữ toàn quyền cho Super Admin
    setPermissions((prev) =>
      prev.map((row) =>
        row.id === permId ? { ...row, [targetRole]: !row[targetRole] } : row,
      ),
    );
  }

  function handleAddStaff(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !email.trim()) {
      setFormError("Vui lòng nhập Họ tên và Email đăng nhập.");
      return;
    }

    const created: StaffMember = {
      id: `st-${Date.now()}`,
      code: `NV-${String(staffList.length + 1).padStart(3, "0")}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || "—",
      role,
      branchName,
      status: "ACTIVE",
      lastActive: "Vừa tạo",
    };

    setStaffList((prev) => [created, ...prev]);
    setFullName("");
    setEmail("");
    setPhone("");
    setRole("TECHNICIAN");
    setBranchName(BRANCH_OPTIONS[1]);
    setShowAddModal(false);
  }

  return (
    <div className="space-y-4">
      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng nhân sự hệ thống
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.total} người
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Đồng bộ trên toàn bộ 4 trạm Hà Nội
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đang hoạt động
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {summary.active} tài khoản
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            Xác thực JWT &amp; RBAC
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Quản trị &amp; Quản lý trạm
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.admins} nhân sự
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Có quyền điều phối kho &amp; báo cáo SLA
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tài khoản tạm khóa
          </div>
          <div className="text-2xl font-extrabold text-[#c84b11] mt-1.5">
            {summary.locked} tài khoản
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Đã thu hồi phiên truy cập nội bộ
          </div>
        </div>
      </div>

      {/* TAB SWITCHER & TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("STAFF")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === "STAFF"
                ? "bg-white text-[#146c60] shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Users size={14} />
            Danh sách nhân sự
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("MATRIX")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === "MATRIX"
                ? "bg-white text-[#146c60] shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShieldCheck size={14} />
            Ma trận phân quyền RBAC
          </button>
        </div>

        {activeTab === "STAFF" && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm tên, email, mã NV, chi nhánh..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "ALL" | StaffRole)}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none focus:border-[#146c60]"
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="ADMIN">Super Admin</option>
              <option value="MANAGER">Quản lý trạm</option>
              <option value="RECEPTIONIST">Lễ tân</option>
              <option value="TECHNICIAN">Kỹ thuật viên</option>
            </select>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="h-9 px-3.5 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
            >
              <Plus size={15} />
              Thêm nhân sự
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: STAFF TABLE */}
      {activeTab === "STAFF" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <UserCheck size={15} className="text-[#146c60]" />
              Danh sách tài khoản nhân sự
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredStaff.length} kết quả
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Nhân sự</th>
                  <th className="py-3 px-3">Chi nhánh trực thuộc</th>
                  <th className="py-3 px-3">Vai trò RBAC</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3">Hoạt động gần nhất</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((member) => {
                  const roleMeta = ROLE_LABELS[member.role];
                  const initials = member.fullName
                    .split(" ")
                    .filter(Boolean)
                    .slice(-2)
                    .map((w) => w[0]?.toUpperCase())
                    .join("");

                  return (
                    <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-teal-50 border border-teal-200 text-[#146c60] font-extrabold text-[11px] flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-extrabold text-slate-900">
                              {member.fullName}{" "}
                              <span className="font-mono text-[10.5px] font-semibold text-slate-400 ml-1">
                                {member.code}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {member.email} • {member.phone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                          <Building2 size={14} className="text-[#146c60] shrink-0" />
                          {member.branchName}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <select
                          value={member.role}
                          onChange={(e) => handleChangeRole(member.id, e.target.value as StaffRole)}
                          className={`px-2.5 py-1 rounded-md border text-[11px] font-bold outline-none cursor-pointer ${roleMeta.className}`}
                        >
                          <option value="ADMIN">Super Admin</option>
                          <option value="MANAGER">Quản lý trạm</option>
                          <option value="RECEPTIONIST">Lễ tân</option>
                          <option value="TECHNICIAN">Kỹ thuật viên</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-3">
                        {member.status === "ACTIVE" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-300">
                            Đã khóa
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-slate-500">{member.lastActive}</td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleLock(member.id)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            member.status === "ACTIVE"
                              ? "border-slate-200 bg-white text-slate-700 hover:border-[#c84b11] hover:text-[#c84b11]"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {member.status === "ACTIVE" ? (
                            <>
                              <Lock size={12} /> Khóa
                            </>
                          ) : (
                            <>
                              <Unlock size={12} /> Mở khóa
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RBAC PERMISSION MATRIX */}
      {activeTab === "MATRIX" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <KeyRound size={15} className="text-[#146c60]" />
                Ma trận phân quyền chức năng theo vai trò
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Bấm vào từng ô để bật/tắt quyền truy cập. Tài khoản Super Admin luôn giữ toàn quyền hệ thống.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Nhóm chức năng / Quyền hạn</th>
                  <th className="py-3 px-4 text-center">Super Admin</th>
                  <th className="py-3 px-4 text-center">Quản lý trạm</th>
                  <th className="py-3 px-4 text-center">Lễ tân</th>
                  <th className="py-3 px-4 text-center">Kỹ thuật viên</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permissions.map((perm) => (
                  <tr key={perm.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="text-[10.5px] font-bold text-[#146c60] uppercase">
                        {perm.module}
                      </div>
                      <div className="font-semibold text-slate-800 mt-0.5">{perm.label}</div>
                    </td>

                    {(["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"] as const).map((r) => {
                      const allowed = perm[r];
                      const isLockedAdmin = r === "ADMIN";
                      return (
                        <td key={r} className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            disabled={isLockedAdmin}
                            onClick={() => handleTogglePermission(perm.id, r)}
                            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                              allowed
                                ? "bg-[#146c60] border-[#146c60] text-white"
                                : "bg-white border-slate-300 text-slate-300 hover:border-slate-400"
                            } ${isLockedAdmin ? "opacity-80 cursor-not-allowed" : "cursor-pointer"}`}
                            aria-label={`${perm.label} - ${r}`}
                          >
                            {allowed ? <Check size={15} /> : null}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL THÊM NHÂN SỰ MỚI */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Thêm tài khoản nhân sự mới
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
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

            <form onSubmit={handleAddStaff} className="space-y-3.5 text-xs" noValidate>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Văn An"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email đăng nhập *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="an.nv@repairhub.vn"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vai trò RBAC</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    <option value="TECHNICIAN">Kỹ thuật viên</option>
                    <option value="RECEPTIONIST">Lễ tân</option>
                    <option value="MANAGER">Quản lý trạm</option>
                    <option value="ADMIN">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Chi nhánh trực thuộc</label>
                  <select
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    {BRANCH_OPTIONS.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-9 px-4 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#10584e] font-bold text-white cursor-pointer"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
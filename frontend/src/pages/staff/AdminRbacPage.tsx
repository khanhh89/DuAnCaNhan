import { FormEvent, useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import {
  Edit2,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  X,
} from "lucide-react";
import {
  createUser,
  deleteUser,
  listBranches,
  listUsers,
  setUserActive,
  updateUser,
} from "../../api/directory";
import type { Branch, UserProfile } from "../../api/types";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";

type StaffRole = UserProfile["role"];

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

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    const msg = (err.response?.data as { message?: string | string[] } | undefined)?.message;
    if (Array.isArray(msg)) return msg.join(", ");
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return err instanceof Error && err.message ? err.message : fallback;
}

export default function AdminRbacPage() {
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 3000);
  const [roleFilter, setRoleFilter] = useState<StaffRole | "ALL">("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("TECHNICIAN");
  const [branchId, setBranchId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [u, b] = await Promise.all([listUsers(), listBranches()]);
      setStaff(u);
      setBranches(b);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách nhân sự.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const branchNameById = useMemo(() => {
    const map = new Map<string, string>();
    branches.forEach((b) => map.set(b.id, b.name));
    return map;
  }, [branches]);

  const filteredStaff = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return staff.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone ?? "").toLowerCase().includes(q)
      );
    });
  }, [staff, debouncedSearch, roleFilter]);

  function openCreateModal() {
    setEditingUser(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setRole("TECHNICIAN");
    setBranchId(branches[0]?.id ?? "");
    setModalOpen(true);
  }

  function openEditModal(u: UserProfile) {
    setEditingUser(u);
    setFullName(u.fullName);
    setEmail(u.email);
    setPhone(u.phone ?? "");
    setPassword("");
    setRole(u.role);
    setBranchId(u.branchId ?? "");
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editingUser) {
        await updateUser(editingUser.id, {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          role,
          branchId: branchId || undefined,
        });
      } else {
        await createUser({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role,
          phone: phone.trim() || undefined,
          branchId: branchId || undefined,
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, "Thao tác không thành công."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(u: UserProfile) {
    const isLocked = u.status === "LOCKED" || u.status === "DISABLED";
    try {
      await setUserActive(u.id, isLocked);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể cập nhật trạng thái.");
    }
  }

  async function handleDelete(u: UserProfile) {
    if (!window.confirm(`Xóa tài khoản ${u.fullName}?`)) return;
    try {
      await deleteUser(u.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa tài khoản.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#146c60] flex items-center justify-center">
            <ShieldCheck size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">Quản lý nhân sự & Phân quyền (RBAC)</h1>
            <p className="text-xs text-slate-500">Quản lý tài khoản nhân viên, vai trò và chi nhánh trực thuộc</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} /> Thêm nhân sự
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên, email, SĐT..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#146c60]"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as StaffRole | "ALL")}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="ADMIN">Super Admin</option>
            <option value="MANAGER">Quản lý trạm</option>
            <option value="RECEPTIONIST">Lễ tân</option>
            <option value="TECHNICIAN">Kỹ thuật viên</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 pr-3">Họ và tên</th>
                <th className="py-2.5 pr-3">Email</th>
                <th className="py-2.5 pr-3">Vai trò</th>
                <th className="py-2.5 pr-3">Chi nhánh</th>
                <th className="py-2.5 pr-3">Trạng thái</th>
                <th className="py-2.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStaff.map((u) => {
                const badge = ROLE_LABELS[u.role];
                const isLocked = u.status === "LOCKED" || u.status === "DISABLED";
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Users size={13} className="text-slate-400" />
                        <span>{u.fullName}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{u.email}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {u.branchId ? branchNameById.get(u.branchId) ?? "—" : "Toàn chuỗi"}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          isLocked
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {isLocked ? "Đã khóa" : "Hoạt động"}
                      </span>
                    </td>
                    <td className="py-2.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title="Chỉnh sửa"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(u)}
                        className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        title={isLocked ? "Mở khóa" : "Khóa tài khoản"}
                      >
                        {isLocked ? <Unlock size={12} /> : <Lock size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(u)}
                        className="p-1.5 rounded-md border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                        title="Xóa"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredStaff.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    {loading ? "Đang tải danh sách nhân sự..." : "Không tìm thấy nhân sự phù hợp."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                {editingUser ? "Cập nhật nhân sự" : "Thêm nhân sự mới"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Họ và tên *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              {!editingUser && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mật khẩu * (tối thiểu 8 ký tự, hoa/thường/số)</label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                </div>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vai trò *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="ADMIN">Super Admin</option>
                    <option value="MANAGER">Quản lý trạm</option>
                    <option value="RECEPTIONIST">Lễ tân</option>
                    <option value="TECHNICIAN">Kỹ thuật viên</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số điện thoại</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Chi nhánh</label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="">Toàn chuỗi</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-slate-200 font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Đang lưu..." : editingUser ? "Lưu thay đổi" : "Tạo nhân sự"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

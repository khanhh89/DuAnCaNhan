import { FormEvent, useEffect, useState } from "react";
import { Search, ShieldCheck, UserPlus } from "lucide-react";
import * as directoryApi from "../../api/directory";
import type { Branch, UserProfile } from "../../api/types";
import { useAuth } from "../../context/AuthContext";

const roleLabels: Record<UserProfile["role"], string> = {
  ADMIN: "Quản trị viên",
  MANAGER: "Quản lý",
  RECEPTIONIST: "Lễ tân",
  TECHNICIAN: "Kỹ thuật viên",
};

type UserForm = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: UserProfile["role"];
  branchId: string;
};

const emptyForm: UserForm = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  role: "TECHNICIAN",
  branchId: "",
};

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function statusLabel(status?: UserProfile["status"]): string {
  if (status === "ACTIVE") return "Đang hoạt động";
  if (status === "LOCKED") return "Đã khóa";
  if (status === "DISABLED") return "Đã vô hiệu hóa";
  return "Không xác định";
}

export default function AdminRbacPage() {
  const { user } = useAuth();
  const canRead = user?.role === "ADMIN" || user?.role === "MANAGER";
  const canManage = user?.role === "ADMIN";
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<UserProfile["role"] | "">("");
  const [loading, setLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchesReloadId, setBranchesReloadId] = useState(0);
  const [error, setError] = useState("");
  const [branchesError, setBranchesError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [reloadId, setReloadId] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!canRead) return;
    let active = true;
    setBranchesLoading(true);
    setBranchesError("");
    directoryApi.listBranches()
      .then((result) => {
        if (active) setBranches(result);
      })
      .catch((cause: unknown) => {
        if (active) setBranchesError(messageOf(cause, "Không thể tải danh sách chi nhánh."));
      })
      .finally(() => {
        if (active) setBranchesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canRead, branchesReloadId]);

  useEffect(() => {
    if (!canRead) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      directoryApi.listUsers({
        q: query.trim() || undefined,
        role: role || undefined,
      })
        .then((result) => {
          if (active) setUsers(result);
        })
        .catch((cause: unknown) => {
          if (active) setError(messageOf(cause, "Không thể tải danh sách nhân viên."));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [canRead, query, role, reloadId]);

  function openCreateForm() {
    setEditingUser(null);
    setForm(emptyForm);
    setMutationError("");
    setFormOpen(true);
  }

  function openEditForm(person: UserProfile) {
    setEditingUser(person);
    setForm({
      fullName: person.fullName,
      email: person.email,
      password: "",
      phone: person.phone ?? "",
      role: person.role,
      branchId: person.branchId ?? "",
    });
    setMutationError("");
    setFormOpen(true);
  }

  async function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setMutationError("");
    const common = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      role: form.role,
      ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
      ...(form.branchId ? { branchId: form.branchId } : {}),
    };
    try {
      if (editingUser) {
        await directoryApi.updateUser(editingUser.id, common);
      } else {
        await directoryApi.createUser({
          ...common,
          password: form.password,
        });
      }
      setFormOpen(false);
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể lưu tài khoản. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleUser(person: UserProfile) {
    setMutationError("");
    try {
      await directoryApi.setUserActive(person.id, person.status !== "ACTIVE");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể cập nhật trạng thái tài khoản."));
    }
  }

  async function removeUser(person: UserProfile) {
    if (!window.confirm(`Xóa tài khoản ${person.fullName}?`)) return;
    setMutationError("");
    try {
      await directoryApi.deleteUser(person.id);
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể xóa tài khoản."));
    }
  }

  if (!canRead) {
    return <div className="form-error" role="alert">Bạn không có quyền truy cập chức năng quản lý người dùng.</div>;
  }

  const branchesById = new Map(branches.map((branch) => [branch.id, branch.name]));

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">QUẢN TRỊ HỆ THỐNG / F01 · F02</span>
        <h1>Người dùng & phân quyền</h1>
        <p>Quản lý tài khoản, vai trò và phạm vi truy cập theo chi nhánh.</p>
      </div>
      {canManage && <button className="button button-primary" type="button" onClick={openCreateForm}><UserPlus size={16} /> Thêm nhân viên</button>}
    </div>
    <div className="rbac-banner"><ShieldCheck size={20} /><div><b>Kiểm soát truy cập RBAC</b><span>Quyền hạn được gán theo vai trò và giới hạn theo chi nhánh làm việc.</span></div></div>
    {branchesError && <div className="form-error" role="alert">{branchesError} <button className="text-button" type="button" onClick={() => setBranchesReloadId((current) => current + 1)}>Tải lại</button></div>}
    {mutationError && <div className="form-error" role="alert">{mutationError}</div>}
    {formOpen && <section className="panel" role="dialog" aria-labelledby="user-form-title">
      <div className="panel-heading"><h2 id="user-form-title">{editingUser ? "Cập nhật nhân viên" : "Thêm nhân viên"}</h2></div>
      <form className="form-stack" onSubmit={(event) => void saveUser(event)}>
        <label>Họ và tên<input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required maxLength={160} /></label>
        <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required maxLength={254} /></label>
        {!editingUser && <label>Mật khẩu<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={8} autoComplete="new-password" /></label>}
        <label>Số điện thoại<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} maxLength={32} /></label>
        <label>Vai trò<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as UserProfile["role"] })}>
          {Object.entries(roleLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
        </select></label>
        <label>Chi nhánh<select value={form.branchId} onChange={(event) => setForm({ ...form, branchId: event.target.value })}>
          <option value="">Chưa gán chi nhánh</option>
          {branches.map((branch) => <option value={branch.id} key={branch.id}>{branch.name}</option>)}
        </select></label>
        {branchesLoading && <span className="muted">Đang tải chi nhánh...</span>}
        {mutationError && <div className="form-error" role="alert">{mutationError}</div>}
        <div className="hero-actions">
          <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Đang lưu..." : editingUser ? "Lưu thay đổi" : "Tạo tài khoản"}</button>
          <button className="button button-outline" type="button" onClick={() => setFormOpen(false)}>Hủy</button>
        </div>
      </form>
    </section>}
    <section className="panel people-panel">
      <div className="board-toolbar">
        <div className="search-field"><Search size={16} /><input placeholder="Tìm tên hoặc email nhân viên..." value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <select value={role} onChange={(event) => setRole(event.target.value as UserProfile["role"] | "")} aria-label="Lọc vai trò">
          <option value="">Tất cả vai trò</option>
          {Object.entries(roleLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
        </select>
      </div>
      {error && <div className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button></div>}
      {loading && <div className="inline-notice" role="status">Đang tải danh sách nhân viên...</div>}
      {!loading && !error && users.length === 0 && <div className="inline-notice" role="status">Chưa có nhân viên phù hợp.</div>}
      {!error && users.length > 0 && <div className="table-scroll"><table><thead><tr><th>Nhân viên</th><th>Vai trò</th><th>Chi nhánh</th><th>Trạng thái</th>{canManage && <th>Thao tác</th>}</tr></thead><tbody>
        {users.map((person) => <tr key={person.id}>
          <td><div className="person-cell"><span className="avatar mini">{person.fullName.slice(0, 1)}</span><div><b>{person.fullName}</b><small>{person.email}</small></div></div></td>
          <td>{roleLabels[person.role]}</td>
          <td>{person.branchId ? branchesById.get(person.branchId) ?? "Không xác định" : "Chưa gán"}</td>
          <td><span className={`active-status${person.status === "ACTIVE" ? "" : " inactive"}`}><i />{statusLabel(person.status)}</span></td>
          {canManage && <td className="table-actions">
            <button className="text-button" type="button" aria-label={`Sửa ${person.fullName}`} onClick={() => openEditForm(person)}>Sửa</button>
            <button className="text-button" type="button" aria-label={`${person.status === "ACTIVE" ? "Khóa tài khoản" : "Mở khóa tài khoản"} ${person.fullName}`} disabled={!person.status} onClick={() => void toggleUser(person)}>{person.status === "ACTIVE" ? "Khóa" : "Mở khóa"}</button>
            <button className="text-button" type="button" aria-label={`Xóa ${person.fullName}`} onClick={() => void removeUser(person)}>Xóa</button>
          </td>}
        </tr>)}
      </tbody></table></div>}
    </section>
  </>;
}

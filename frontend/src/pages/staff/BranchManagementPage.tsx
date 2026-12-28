import { FormEvent, useEffect, useMemo, useState } from "react";
import { Building2, Edit2, MapPin, Phone, Plus, Search, Trash2, X } from "lucide-react";
import { createBranch, deleteBranch, listBranches, updateBranch } from "../../api/directory";
import type { Branch } from "../../api/types";

export default function BranchManagementPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadBranches() {
    setLoading(true);
    setError(null);
    try {
      const data = await listBranches();
      setBranches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách chi nhánh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBranches();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return branches;
    return branches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        (b.address ?? "").toLowerCase().includes(q),
    );
  }, [branches, search]);

  function openCreate() {
    setEditing(null);
    setCode("");
    setName("");
    setAddress("");
    setPhone("");
    setModalOpen(true);
  }

  function openEdit(b: Branch) {
    setEditing(b);
    setCode(b.code);
    setName(b.name);
    setAddress(b.address ?? "");
    setPhone(b.phone ?? "");
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editing) {
        await updateBranch(editing.id, {
          code: code.trim(),
          name: name.trim(),
          address: address.trim() || undefined,
          phone: phone.trim() || undefined,
        });
      } else {
        await createBranch({
          code: code.trim(),
          name: name.trim(),
          address: address.trim() || undefined,
          phone: phone.trim() || undefined,
        });
      }
      setModalOpen(false);
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu chi nhánh.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(b: Branch) {
    if (!window.confirm(`Ngừng hoạt động chi nhánh ${b.name}?`)) return;
    try {
      await deleteBranch(b.id);
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa chi nhánh.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#146c60] flex items-center justify-center">
            <Building2 size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">Quản lý chi nhánh</h1>
            <p className="text-xs text-slate-500">Thêm mới, cập nhật và quản lý các trạm sửa chữa trong hệ thống</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} /> Thêm chi nhánh
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã, tên, địa chỉ..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#146c60]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((b) => (
            <div key={b.id} className="border border-slate-200 rounded-xl p-4 space-y-2.5 hover:border-[#146c60]/50 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {b.code}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-1">{b.name}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    title="Chỉnh sửa"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(b)}
                    className="p-1.5 rounded-md border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                    title="Ngừng hoạt động"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div className="flex items-start gap-1.5">
                  <MapPin size={13} className="shrink-0 mt-0.5 text-slate-400" />
                  <span>{b.address || "Chưa cập nhật địa chỉ"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone size={13} className="shrink-0 text-slate-400" />
                  <span>{b.phone || "Chưa có số điện thoại"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-xs text-slate-500 py-8 text-center">
            {loading ? "Đang tải danh sách chi nhánh..." : "Chưa có chi nhánh nào."}
          </p>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                {editing ? "Cập nhật chi nhánh" : "Thêm chi nhánh mới"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mã chi nhánh *</label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VD: CN-HD-01"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên chi nhánh *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Chi nhánh Hà Đông"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Địa chỉ</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Số điện thoại</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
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
                  {submitting ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo chi nhánh"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

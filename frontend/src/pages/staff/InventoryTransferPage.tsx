import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Edit2,
  Package,
  PackagePlus,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  createPart,
  deletePart,
  listParts,
  receiveStock,
  updatePart,
} from "../../api/inventory";
import type { Part } from "../../api/types";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";

export default function InventoryTransferPage() {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 3000);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [partModalOpen, setPartModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<Part | null>(null);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [compatibleModel, setCompatibleModel] = useState("");
  const [unit, setUnit] = useState("cái");
  const [unitPrice, setUnitPrice] = useState("0");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [warrantyMonths, setWarrantyMonths] = useState("6");
  const [submitting, setSubmitting] = useState(false);

  const [stockModalPart, setStockModalPart] = useState<Part | null>(null);
  const [stockInQty, setStockInQty] = useState("1");
  const [stockInReason, setStockInReason] = useState("Nhập kho định kỳ");

  async function loadParts() {
    setLoading(true);
    setError(null);
    try {
      const data = await listParts();
      setParts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách linh kiện.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadParts();
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return parts.filter((p) => {
      if (lowStockOnly && p.stockQuantity > 5) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.compatibleModel ?? "").toLowerCase().includes(q)
      );
    });
  }, [parts, debouncedSearch, lowStockOnly]);

  function openCreate() {
    setEditingPart(null);
    setSku("");
    setName("");
    setCompatibleModel("");
    setUnit("cái");
    setUnitPrice("0");
    setStockQuantity("0");
    setWarrantyMonths("6");
    setPartModalOpen(true);
  }

  function openEdit(p: Part) {
    setEditingPart(p);
    setSku(p.sku);
    setName(p.name);
    setCompatibleModel(p.compatibleModel ?? "");
    setUnit(p.unit || "cái");
    setUnitPrice(String(p.unitPrice));
    setStockQuantity(String(p.stockQuantity));
    setWarrantyMonths(String(p.warrantyMonths));
    setPartModalOpen(true);
  }

  async function handleSavePart(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (editingPart) {
        await updatePart(editingPart.id, {
          name: name.trim(),
          compatibleModel: compatibleModel.trim() || undefined,
          unit: unit.trim() || "cái",
          unitPrice: Number(unitPrice) || 0,
          warrantyMonths: Number(warrantyMonths) || 0,
        });
      } else {
        await createPart({
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          compatibleModel: compatibleModel.trim() || undefined,
          unit: unit.trim() || "cái",
          unitPrice: Number(unitPrice) || 0,
          stockQuantity: Number(stockQuantity) || 0,
          warrantyMonths: Number(warrantyMonths) || 0,
        });
      }
      setPartModalOpen(false);
      await loadParts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu linh kiện.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStockIn(e: FormEvent) {
    e.preventDefault();
    if (!stockModalPart) return;
    setSubmitting(true);
    setError(null);
    try {
      await receiveStock(
        stockModalPart.id,
        Math.max(1, Number(stockInQty) || 1),
        stockInReason.trim() || "Nhập kho",
      );
      setStockModalPart(null);
      await loadParts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể nhập kho linh kiện.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(p: Part) {
    if (!window.confirm(`Ngừng sử dụng linh kiện ${p.name} (${p.sku})?`)) return;
    try {
      await deletePart(p.id);
      await loadParts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa linh kiện.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#146c60] flex items-center justify-center">
            <Package size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">Kho & Nhập linh kiện ({parts.length} SKU)</h1>
            <p className="text-xs text-slate-500">Quản lý danh mục linh kiện, nhập kho và theo dõi tồn kho tối thiểu</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadParts()}
            disabled={loading}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Làm mới
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} /> Thêm linh kiện
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertTriangle size={14} />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo SKU, tên linh kiện, model..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#146c60]"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#c84b11]"
            />
            <span>Chỉ hiện sắp hết hàng (≤ 5)</span>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 pr-3">SKU</th>
                <th className="py-2.5 pr-3">Tên linh kiện</th>
                <th className="py-2.5 pr-3">Model tương thích</th>
                <th className="py-2.5 pr-3">Đơn giá</th>
                <th className="py-2.5 pr-3">Tồn kho</th>
                <th className="py-2.5 pr-3">Bảo hành</th>
                <th className="py-2.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3 font-mono font-bold text-slate-800">{p.sku}</td>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900">{p.name}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{p.compatibleModel || "—"}</td>
                  <td className="py-2.5 pr-3 font-bold text-slate-800">
                    {p.unitPrice.toLocaleString("vi-VN")} đ
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        p.stockQuantity <= 0
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : p.stockQuantity <= 5
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {p.stockQuantity} {p.unit}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-600">{p.warrantyMonths} tháng</td>
                  <td className="py-2.5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setStockModalPart(p);
                        setStockInQty("1");
                        setStockInReason("Nhập kho bổ sung");
                      }}
                      className="px-2 py-1 rounded-md bg-[#146c60] hover:bg-[#0f544b] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <PackagePlus size={12} /> Nhập kho
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                      title="Chỉnh sửa"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p)}
                      className="p-1.5 rounded-md border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                      title="Xóa"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    {loading ? "Đang tải danh mục linh kiện..." : "Không tìm thấy linh kiện phù hợp."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT PART MODAL */}
      {partModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                {editingPart ? "Cập nhật linh kiện" : "Thêm linh kiện mới"}
              </h2>
              <button type="button" onClick={() => setPartModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={(e) => void handleSavePart(e)} className="space-y-3 text-xs">
              {!editingPart && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mã SKU *</label>
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="VD: PIN-IP15P"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên linh kiện *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Model tương thích</label>
                <input
                  value={compatibleModel}
                  onChange={(e) => setCompatibleModel(e.target.value)}
                  placeholder="VD: iPhone 15 Pro"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Đơn giá (VNĐ) *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Đơn vị</label>
                  <input
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {!editingPart && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tồn kho ban đầu</label>
                    <input
                      type="number"
                      min={0}
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bảo hành (tháng)</label>
                  <input
                    type="number"
                    min={0}
                    value={warrantyMonths}
                    onChange={(e) => setWarrantyMonths(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPartModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-slate-200 font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Đang lưu..." : editingPart ? "Lưu thay đổi" : "Tạo linh kiện"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STOCK IN MODAL */}
      {stockModalPart && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-sm p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                Nhập kho: {stockModalPart.sku}
              </h2>
              <button type="button" onClick={() => setStockModalPart(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={(e) => void handleStockIn(e)} className="space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">{stockModalPart.name}</div>
                <div className="text-slate-500 mt-0.5">
                  Tồn hiện tại: <strong>{stockModalPart.stockQuantity} {stockModalPart.unit}</strong>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Số lượng nhập thêm *</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={stockInQty}
                  onChange={(e) => setStockInQty(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Lý do nhập kho</label>
                <input
                  value={stockInReason}
                  onChange={(e) => setStockInReason(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStockModalPart(null)}
                  className="h-9 px-4 rounded-lg border border-slate-200 font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Đang nhập..." : "Xác nhận nhập kho"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

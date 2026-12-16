import { FormEvent, useEffect, useMemo, useState } from "react";
import { Boxes, PackagePlus, Plus, RotateCw } from "lucide-react";
import { createPart, listParts, receiveStock, type PartInput } from "../../api/inventory";
import type { Part } from "../../api/types";
import { useAuth } from "../../context/AuthContext";

const emptyPart: PartInput = {
  sku: "",
  name: "",
  compatibleModel: "",
  unit: "cái",
  unitPrice: 0,
  stockQuantity: 0,
  warrantyMonths: 0,
};

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

export default function InventoryTransferPage() {
  const { user } = useAuth();
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [reloadId, setReloadId] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [partForm, setPartForm] = useState<PartInput>(emptyPart);
  const [stockPart, setStockPart] = useState<Part | null>(null);
  const [stockQuantity, setStockQuantity] = useState("1");
  const [stockReason, setStockReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listParts()
      .then((result) => {
        if (active) setParts(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(messageOf(cause, "Không thể tải tồn kho linh kiện."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadId]);

  const visibleParts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("vi-VN");
    if (!normalized) return parts;
    return parts.filter((part) =>
      `${part.sku} ${part.name} ${part.compatibleModel ?? ""}`.toLocaleLowerCase("vi-VN").includes(normalized),
    );
  }, [parts, query]);
  const totalUnits = parts.reduce((sum, part) => sum + part.stockQuantity, 0);
  const outOfStock = parts.filter((part) => part.stockQuantity === 0).length;
  const canManageStock = user?.role === "ADMIN" || user?.role === "MANAGER";

  async function savePart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMutationError("");
    try {
      await createPart({
        ...partForm,
        unitPrice: Number(partForm.unitPrice),
        stockQuantity: Number(partForm.stockQuantity),
        warrantyMonths: Number(partForm.warrantyMonths),
      });
      setPartForm(emptyPart);
      setFormOpen(false);
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể tạo mã linh kiện."));
    } finally {
      setBusy(false);
    }
  }

  async function addStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stockPart) return;
    setBusy(true);
    setMutationError("");
    try {
      await receiveStock(stockPart.id, Number(stockQuantity), stockReason.trim());
      setStockPart(null);
      setStockQuantity("1");
      setStockReason("");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể nhập kho."));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">KHO VẬN / F11</span>
        <h1>Kho linh kiện</h1>
        <p>Tra cứu tồn kho, khai báo mã hàng và ghi nhận nhập kho. API hiện chưa hỗ trợ điều chuyển giữa chi nhánh.</p>
      </div>
      {canManageStock && <button className="button button-primary" type="button" onClick={() => setFormOpen((open) => !open)}>
        <Plus size={16} /> Thêm linh kiện
      </button>}
    </div>
    <div className="metric-grid transfer-stats">
      <article className="metric-card"><div className="metric-card-top"><span className="feature-icon blue-bg"><Boxes size={18} /></span></div><strong>{parts.length}</strong><span>Mã linh kiện</span></article>
      <article className="metric-card"><div className="metric-card-top"><span className="feature-icon green-bg"><PackagePlus size={18} /></span></div><strong>{totalUnits}</strong><span>Tổng số lượng tồn</span></article>
      <article className="metric-card"><div className="metric-card-top"><span className="feature-icon amber-bg"><RotateCw size={18} /></span></div><strong>{outOfStock}</strong><span>Đã hết hàng</span></article>
    </div>

    {mutationError && <div className="form-error" role="alert">{mutationError}</div>}
    {formOpen && canManageStock && <section className="panel inventory-form" aria-labelledby="create-part-title">
      <div className="panel-heading"><h2 id="create-part-title">Thêm mã linh kiện</h2></div>
      <form className="form-grid" onSubmit={(event) => void savePart(event)}>
        <label>SKU<input value={partForm.sku} onChange={(event) => setPartForm({ ...partForm, sku: event.target.value })} required maxLength={100} /></label>
        <label>Tên linh kiện<input value={partForm.name} onChange={(event) => setPartForm({ ...partForm, name: event.target.value })} required maxLength={200} /></label>
        <label>Model tương thích<input value={partForm.compatibleModel} onChange={(event) => setPartForm({ ...partForm, compatibleModel: event.target.value })} /></label>
        <label>Đơn vị<input value={partForm.unit} onChange={(event) => setPartForm({ ...partForm, unit: event.target.value })} required /></label>
        <label>Đơn giá (₫)<input type="number" min="0" step="1000" value={partForm.unitPrice} onChange={(event) => setPartForm({ ...partForm, unitPrice: Number(event.target.value) })} required /></label>
        <label>Tồn ban đầu<input type="number" min="0" value={partForm.stockQuantity} onChange={(event) => setPartForm({ ...partForm, stockQuantity: Number(event.target.value) })} required /></label>
        <label>Bảo hành (tháng)<input type="number" min="0" value={partForm.warrantyMonths} onChange={(event) => setPartForm({ ...partForm, warrantyMonths: Number(event.target.value) })} required /></label>
        <div className="hero-actions full-span">
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Đang lưu..." : "Tạo linh kiện"}</button>
          <button className="button button-outline" type="button" onClick={() => setFormOpen(false)}>Hủy</button>
        </div>
      </form>
    </section>}

    <section className="panel transfer-panel">
      <div className="panel-heading">
        <div><h2>Tồn kho hiện tại</h2><p>Dữ liệu được tải trực tiếp từ kho linh kiện.</p></div>
      </div>
      <div className="board-toolbar">
        <div className="search-field"><Boxes size={16} /><input aria-label="Tìm linh kiện" placeholder="Tìm SKU, tên hoặc model..." value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      </div>
      {error && <div className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button></div>}
      {loading && <div className="inline-notice" role="status">Đang tải tồn kho...</div>}
      {!loading && !error && visibleParts.length === 0 && <div className="inline-notice" role="status">Không có linh kiện phù hợp.</div>}
      {!loading && !error && visibleParts.length > 0 && <div className="table-scroll">
        <table><thead><tr><th>SKU</th><th>Linh kiện</th><th>Model tương thích</th><th>Đơn vị</th><th>Tồn kho</th><th>Đơn giá</th>{canManageStock && <th>Thao tác</th>}</tr></thead>
          <tbody>{visibleParts.map((part) => <tr key={part.id}>
            <td><b>{part.sku}</b></td><td>{part.name}</td><td>{part.compatibleModel || "—"}</td><td>{part.unit || "—"}</td><td>{part.stockQuantity}</td><td>{formatMoney(part.unitPrice)}</td>
            {canManageStock && <td><button className="text-button" type="button" onClick={() => { setMutationError(""); setStockPart(part); }}>Nhập kho</button></td>}
          </tr>)}</tbody>
        </table>
      </div>}
    </section>

    {stockPart && canManageStock && <div className="modal-backdrop" role="presentation" onClick={() => setStockPart(null)}>
      <section className="modal-card inventory-stock-dialog" role="dialog" aria-modal="true" aria-labelledby="stock-in-title" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={() => setStockPart(null)} aria-label="Đóng">×</button>
        <h2 id="stock-in-title">Nhập kho · {stockPart.sku}</h2>
        <form className="form-stack" onSubmit={(event) => void addStock(event)}>
          <label>Số lượng<input type="number" min="1" value={stockQuantity} onChange={(event) => setStockQuantity(event.target.value)} required /></label>
          <label>Lý do<input value={stockReason} onChange={(event) => setStockReason(event.target.value)} required /></label>
          <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Đang ghi nhận..." : "Xác nhận nhập kho"}</button>
        </form>
      </section>
    </div>}
  </>;
}

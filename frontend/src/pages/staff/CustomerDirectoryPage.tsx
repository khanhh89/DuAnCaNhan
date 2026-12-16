import { FormEvent, useEffect, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import * as directoryApi from "../../api/directory";
import type { Customer, CustomerHistoryView, Device } from "../../api/types";
import { useAuth } from "../../context/AuthContext";

type CustomerForm = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  note: string;
};

const emptyForm: CustomerForm = { fullName: "", phone: "", email: "", address: "", note: "" };

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function CustomerDirectoryPage() {
  const { user } = useAuth();
  const canEdit = user?.role === "ADMIN" || user?.role === "MANAGER" || user?.role === "RECEPTIONIST";
  const canDelete = user?.role === "ADMIN" || user?.role === "MANAGER";
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [reloadId, setReloadId] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [history, setHistory] = useState<CustomerHistoryView | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailReload, setDetailReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    directoryApi.listCustomers(query.trim() || undefined)
      .then((result) => {
        if (active) setCustomers(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(messageOf(cause, "Không thể tải danh sách khách hàng."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, reloadId]);

  useEffect(() => {
    if (!selectedCustomer) {
      setDevices([]);
      setHistory(null);
      return;
    }
    let active = true;
    setDetailLoading(true);
    setDetailError("");
    Promise.all([
      directoryApi.listCustomerDevices(selectedCustomer.id),
      directoryApi.getCustomerHistory(selectedCustomer.id),
    ])
      .then(([deviceList, customerHistory]) => {
        if (!active) return;
        setDevices(deviceList);
        setHistory(customerHistory);
      })
      .catch((cause: unknown) => {
        if (active) setDetailError(messageOf(cause, "Không thể tải hồ sơ khách hàng."));
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCustomer, detailReload]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setMutationError("");
    setFormOpen(true);
  }

  function openEdit(customer: Customer) {
    setEditing(customer);
    setForm({
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email ?? "",
      address: customer.address ?? "",
      note: customer.note ?? "",
    });
    setMutationError("");
    setFormOpen(true);
  }

  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setMutationError("");
    const input = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      ...(form.email.trim() ? { email: form.email.trim() } : {}),
      ...(form.address.trim() ? { address: form.address.trim() } : {}),
      ...(form.note.trim() ? { note: form.note.trim() } : {}),
    };
    try {
      if (editing) await directoryApi.updateCustomer(editing.id, input);
      else await directoryApi.createCustomer(input);
      setFormOpen(false);
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể lưu khách hàng. Vui lòng kiểm tra số điện thoại."));
    } finally {
      setSaving(false);
    }
  }

  async function removeCustomer(customer: Customer) {
    if (!window.confirm(`Ngừng hoạt động khách hàng ${customer.fullName}?`)) return;
    setMutationError("");
    try {
      await directoryApi.deleteCustomer(customer.id);
      if (selectedCustomer?.id === customer.id) setSelectedCustomer(null);
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể ngừng hoạt động khách hàng."));
    }
  }

  return <>
    <div className="page-heading">
      <div><span className="eyebrow">DANH MỤC / F03 · F04</span><h1>Khách hàng & thiết bị</h1><p>Tra cứu hồ sơ, thiết bị và lịch sử sửa chữa từ hệ thống.</p></div>
      {canEdit && <button className="button button-primary" type="button" onClick={openCreate}><UserPlus size={16} /> Thêm khách hàng</button>}
    </div>
    {mutationError && <div className="form-error" role="alert">{mutationError}</div>}
    {formOpen && <section className="panel" role="dialog" aria-labelledby="customer-form-title">
      <div className="panel-heading"><h2 id="customer-form-title">{editing ? "Cập nhật khách hàng" : "Thêm khách hàng"}</h2></div>
      <form className="form-stack" onSubmit={(event) => void saveCustomer(event)}>
        <label>Họ tên<input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required maxLength={160} /></label>
        <label>Số điện thoại<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required maxLength={32} /></label>
        <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label>Địa chỉ<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></label>
        <label>Ghi chú<textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} rows={3} /></label>
        {mutationError && <div className="form-error" role="alert">{mutationError}</div>}
        <div className="hero-actions">
          <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo khách hàng"}</button>
          <button className="button button-outline" type="button" onClick={() => setFormOpen(false)}>Hủy</button>
        </div>
      </form>
    </section>}
    <section className="panel people-panel">
      <div className="board-toolbar"><div className="search-field"><Search size={16} /><input placeholder="Tìm tên hoặc số điện thoại..." value={query} onChange={(event) => setQuery(event.target.value)} /></div></div>
      {error && <div className="form-error" role="alert">{error} <button type="button" className="text-button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button></div>}
      {loading && <div className="inline-notice" role="status">Đang tải khách hàng...</div>}
      {!loading && !error && customers.length === 0 && <div className="inline-notice" role="status">Chưa có khách hàng phù hợp.</div>}
      {!error && customers.length > 0 && <div className="table-scroll"><table><thead><tr><th>Khách hàng</th><th>Số điện thoại</th><th>Email</th><th>Thao tác</th></tr></thead><tbody>
        {customers.map((customer) => <tr key={customer.id}>
          <td><b>{customer.fullName}</b></td><td>{customer.phone}</td><td>{customer.email ?? "—"}</td>
          <td className="table-actions">
            <button type="button" className="text-button" onClick={() => setSelectedCustomer(customer)}>Xem hồ sơ</button>
            {canEdit && <button type="button" className="text-button" aria-label={`Sửa ${customer.fullName}`} onClick={() => openEdit(customer)}>Sửa</button>}
            {canDelete && <button type="button" className="text-button" aria-label={`Xóa ${customer.fullName}`} onClick={() => void removeCustomer(customer)}>Ngừng hoạt động</button>}
          </td>
        </tr>)}
      </tbody></table></div>}
    </section>
    {selectedCustomer && <section className="panel">
      <div className="panel-heading"><div><h2>{selectedCustomer.fullName}</h2><p>{selectedCustomer.phone} · {selectedCustomer.email ?? "Không có email"}</p></div><button className="text-button" type="button" onClick={() => setSelectedCustomer(null)}>Đóng hồ sơ</button></div>
      {detailError && <div className="form-error" role="alert">{detailError} <button className="text-button" type="button" onClick={() => setDetailReload((current) => current + 1)}>Thử lại</button></div>}
      {detailLoading && <div className="inline-notice" role="status">Đang tải thiết bị và lịch sử...</div>}
      {!detailLoading && !detailError && <>
        <h3>Thiết bị ({devices.length})</h3>
        {devices.length ? <ul>{devices.map((device) => <li key={device.id}>{[device.brand, device.model, device.imei, device.serialNumber].filter(Boolean).join(" · ") || "Thiết bị chưa có thông tin nhận dạng"}</li>)}</ul> : <div className="inline-notice" role="status">Chưa có thiết bị.</div>}
        <h3>Lịch sử sửa chữa</h3>
        {history?.tickets.length ? <div className="table-scroll"><table><thead><tr><th>Mã phiếu</th><th>Mô tả lỗi</th><th>Trạng thái</th><th>Ngày tiếp nhận</th></tr></thead><tbody>
          {history.tickets.map((ticket) => <tr key={ticket.id}><td>{ticket.ticketCode}</td><td>{ticket.issueDescription ?? "—"}</td><td>{ticket.status}</td><td>{new Date(ticket.receivedAt).toLocaleString("vi-VN")}</td></tr>)}
        </tbody></table></div> : <div className="inline-notice" role="status">Không có lịch sử sửa chữa.</div>}
        <h3>Bảo hành ({history?.warranties.length ?? 0})</h3>
        {history?.warranties.length ? <ul>{history.warranties.map((warranty) => <li key={warranty.id}>{warranty.status} · {warranty.startDate} – {warranty.endDate}</li>)}</ul> : <div className="inline-notice" role="status">Không có hồ sơ bảo hành.</div>}
      </>}
    </section>}
  </>;
}

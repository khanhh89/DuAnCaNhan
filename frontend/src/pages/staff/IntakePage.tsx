import { FormEvent, useEffect, useRef, useState } from "react";
import { Camera, ScanLine } from "lucide-react";
import { createCustomer, createDevice, listCustomerDevices, listCustomers } from "../../api/directory";
import { submitIntake } from "../../api/intake";
import type { Customer, Device, TicketView } from "../../api/types";
import DeviceWireframePin from "../../components/DeviceWireframePin";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileSize = 10 * 1024 * 1024;

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function IntakePage() {
  const [customerQuery, setCustomerQuery] = useState("");
  const [customerMatches, setCustomerMatches] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [customerError, setCustomerError] = useState("");
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [deviceType, setDeviceType] = useState("PHONE");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [imei, setImei] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [color, setColor] = useState("");
  const [condition, setCondition] = useState("");
  const [accessories, setAccessories] = useState("");
  const [devicePassword, setDevicePassword] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "NORMAL" | "HIGH" | "URGENT">("NORMAL");
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [creatingCustomer, setCreatingCustomer] = useState(false);
  const [creatingDevice, setCreatingDevice] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<TicketView | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const query = customerQuery.trim();
    if (selectedCustomer || !query) {
      setCustomerMatches([]);
      setSearchLoading(false);
      setCustomerError("");
      return;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      setSearchLoading(true);
      setCustomerError("");
      listCustomers(query)
        .then((matches) => {
          if (active) setCustomerMatches(matches);
        })
        .catch((cause: unknown) => {
          if (active) setCustomerError(messageOf(cause, "Không thể tìm khách hàng."));
        })
        .finally(() => {
          if (active) setSearchLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [customerQuery, selectedCustomer]);

  useEffect(() => {
    if (!selectedCustomer) {
      setDevices([]);
      setSelectedDeviceId("");
      return;
    }
    let active = true;
    setDevicesLoading(true);
    setCustomerError("");
    listCustomerDevices(selectedCustomer.id)
      .then((result) => {
        if (active) setDevices(result);
      })
      .catch((cause: unknown) => {
        if (active) setCustomerError(messageOf(cause, "Không thể tải thiết bị của khách hàng."));
      })
      .finally(() => {
        if (active) setDevicesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCustomer]);

  async function addCustomer() {
    setCustomerError("");
    setCreatingCustomer(true);
    try {
      const customer = await createCustomer({
        fullName: customerName.trim(),
        phone: customerQuery.trim(),
        ...(customerEmail.trim() ? { email: customerEmail.trim() } : {}),
      });
      setSelectedCustomer(customer);
      setCustomerQuery(customer.phone);
      setCustomerName("");
      setCustomerEmail("");
    } catch (cause) {
      setCustomerError(messageOf(cause, "Không thể tạo khách hàng. Hãy kiểm tra số điện thoại."));
    } finally {
      setCreatingCustomer(false);
    }
  }

  async function addDevice() {
    if (!selectedCustomer) {
      setError("Hãy chọn hoặc tạo khách hàng trước khi thêm thiết bị.");
      return;
    }
    if (!imei.trim() && !serialNumber.trim()) {
      setError("Cần nhập IMEI hoặc số serial của thiết bị.");
      return;
    }
    setError("");
    setCreatingDevice(true);
    try {
      const device = await createDevice({
        customerId: selectedCustomer.id,
        deviceType,
        brand: brand.trim(),
        model: model.trim(),
        ...(imei.trim() ? { imei: imei.trim() } : {}),
        ...(serialNumber.trim() ? { serialNumber: serialNumber.trim() } : {}),
        ...(color.trim() ? { color: color.trim() } : {}),
        ...(condition.trim() ? { conditionNote: condition.trim() } : {}),
      });
      setDevices((current) => [device, ...current]);
      setSelectedDeviceId(device.id);
    } catch (cause) {
      setError(messageOf(cause, "Không thể tạo thiết bị. Hãy kiểm tra IMEI/serial."));
    } finally {
      setCreatingDevice(false);
    }
  }

  function chooseFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.currentTarget.files ?? []);
    const invalid = selected.find((file) => !allowedTypes.has(file.type) || file.size > maxFileSize);
    if (invalid) {
      setError(`${invalid.name}: chỉ nhận JPG, PNG hoặc WEBP tối đa 10MB.`);
      return;
    }
    setError("");
    setFiles(selected);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(null);
    if (!selectedCustomer) {
      setError("Hãy chọn hoặc tạo khách hàng trước khi tạo phiếu.");
      return;
    }
    const selectedDevice = devices.find((device) => device.id === selectedDeviceId);
    if (!selectedDevice) {
      setError("Hãy chọn hoặc tạo thiết bị trước khi tạo phiếu.");
      return;
    }
    if (!files.length) {
      setError("Cần ít nhất một ảnh hiện trạng ban đầu.");
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await submitIntake({
        customerId: selectedCustomer.id,
        deviceId: selectedDevice.id,
        issueDescription: issueDescription.trim(),
        initialCondition: condition.trim(),
        accessories: accessories.trim(),
        ...(devicePassword ? { devicePassword } : {}),
        priority,
        evidenceFiles: files,
      });
      setSuccess(ticket);
      setIssueDescription("");
      setCondition("");
      setAccessories("");
      setDevicePassword("");
      setFiles([]);
      if (fileInput.current) fileInput.current.value = "";
    } catch (cause) {
      setError(messageOf(cause, "Không thể tạo phiếu. Dữ liệu đã nhập được giữ lại để thử lại."));
    } finally {
      setSubmitting(false);
    }
  }

  function clearCustomer() {
    setSelectedCustomer(null);
    setCustomerMatches([]);
    setDevices([]);
    setSelectedDeviceId("");
    setCustomerQuery("");
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">NGHIỆP VỤ / TIẾP NHẬN</span><h1>Tiếp nhận thiết bị</h1><p>Ghi nhận khách hàng, thiết bị, tình trạng và bằng chứng ban đầu.</p></div></div>
    {error && <div className="form-error" role="alert">{error}</div>}
    {success && <div className="inline-notice" role="status">Đã tạo phiếu <b>{success.ticketCode}</b> thành công.</div>}
    <form className="intake-layout" onSubmit={(event) => void submit(event)}>
      <div className="panel form-panel">
        <h2>Thông tin tiếp nhận</h2>
        <div className="form-grid">
          <label>Số điện thoại khách hàng<input value={customerQuery} onChange={(event) => { setSelectedCustomer(null); setCustomerQuery(event.target.value); setError(""); }} placeholder="0912 345 678" required maxLength={32} /></label>
          <label>Họ tên khách hàng<input value={selectedCustomer?.fullName ?? customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Tên khách hàng mới" required={!selectedCustomer} disabled={Boolean(selectedCustomer)} /></label>
          {selectedCustomer && <div className="full-span inline-notice" role="status">Đang chọn khách hàng {selectedCustomer.fullName} · {selectedCustomer.phone} <button type="button" className="text-button" onClick={clearCustomer}>Bỏ chọn</button></div>}
          {!selectedCustomer && customerQuery.trim() && customerName.trim() && <label>Email khách hàng<input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} /></label>}
          {!selectedCustomer && customerQuery.trim() && customerName.trim() && <div className="full-span"><button className="button button-outline" type="button" disabled={creatingCustomer} onClick={() => void addCustomer()}>{creatingCustomer ? "Đang tạo..." : "Tạo khách hàng mới"}</button></div>}
          {!selectedCustomer && (searchLoading || customerMatches.length > 0) && <div className="full-span customer-matches" aria-live="polite">
            {searchLoading && <span className="muted">Đang tìm khách hàng...</span>}
            {customerMatches.map((customer) => <button type="button" className="button button-outline" key={customer.id} onClick={() => { setSelectedCustomer(customer); setCustomerQuery(customer.phone); setCustomerMatches([]); }}>
              {customer.fullName} · {customer.phone}
            </button>)}
          </div>}
          {customerError && <div className="full-span form-error" role="alert">{customerError}</div>}
          {selectedCustomer && <label className="full-span">Thiết bị hiện có<select value={selectedDeviceId} onChange={(event) => setSelectedDeviceId(event.target.value)} disabled={devicesLoading}>
            <option value="">Tạo thiết bị mới</option>
            {devices.map((device) => <option value={device.id} key={device.id}>{[device.brand, device.model, device.imei, device.serialNumber].filter(Boolean).join(" · ")}</option>)}
          </select></label>}
          {selectedCustomer && <label>Loại thiết bị<select value={deviceType} onChange={(event) => setDeviceType(event.target.value)}><option value="PHONE">Điện thoại</option><option value="LAPTOP">Laptop</option><option value="TABLET">Máy tính bảng</option><option value="APPLIANCE">Thiết bị gia dụng</option><option value="OTHER">Khác</option></select></label>}
          {selectedCustomer && <label>Hãng<input value={brand} onChange={(event) => setBrand(event.target.value)} placeholder="Apple, Samsung..." /></label>}
          {selectedCustomer && <label>Model<input value={model} onChange={(event) => setModel(event.target.value)} placeholder="iPhone 15 Pro" /></label>}
          {selectedCustomer && <label>IMEI<input value={imei} onChange={(event) => setImei(event.target.value)} inputMode="numeric" maxLength={15} /></label>}
          {selectedCustomer && <label>Số serial<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} /></label>}
          {selectedCustomer && <label>Màu sắc<input value={color} onChange={(event) => setColor(event.target.value)} /></label>}
          {selectedCustomer && !selectedDeviceId && <div className="full-span"><button type="button" className="button button-outline" onClick={() => void addDevice()} disabled={creatingDevice || devicesLoading}>{creatingDevice ? "Đang tạo thiết bị..." : "Tạo và chọn thiết bị"}</button></div>}
          {selectedCustomer && <label>Độ ưu tiên<select value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}><option value="NORMAL">Bình thường</option><option value="LOW">Thấp</option><option value="HIGH">Cao</option><option value="URGENT">Khẩn cấp</option></select></label>}
          {selectedCustomer && <label className="full-span">Mô tả lỗi khách hàng<input value={issueDescription} onChange={(event) => setIssueDescription(event.target.value)} placeholder="Mô tả triệu chứng và bối cảnh phát sinh..." required /></label>}
          {selectedCustomer && <label className="full-span">Phụ kiện đi kèm<input value={accessories} onChange={(event) => setAccessories(event.target.value)} placeholder="Ốp lưng, cáp sạc..." /></label>}
          {selectedCustomer && <label className="full-span">Mật khẩu thiết bị (nếu khách đồng ý)<input type="password" autoComplete="new-password" value={devicePassword} onChange={(event) => setDevicePassword(event.target.value)} /></label>}
        </div>
        {selectedCustomer && <div className="evidence-upload">
          <Camera size={19} />
          <div><b>Ảnh hiện trạng ban đầu <span className="required">*</span></b><small>Tối đa 10MB/ảnh · JPG, PNG, WEBP</small>{files.length > 0 && <small>{files.length} ảnh đã chọn</small>}</div>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Tải ảnh bằng chứng" onChange={chooseFiles} />
        </div>}
        {selectedCustomer && <p className="muted small"><ScanLine size={14} /> AI OCR chưa được cấu hình trong backend.</p>}
        {selectedCustomer && <button className="button button-primary" type="submit" disabled={submitting || !selectedDeviceId || !files.length}>{submitting ? "Đang tải ảnh và tạo phiếu..." : "Tạo phiếu tiếp nhận"}</button>}
      </div>
      <aside className="panel condition-panel">
        <h2>Ghi nhận hiện trạng</h2>
        <DeviceWireframePin />
        <label>Ghi chú ngoại quan<textarea rows={4} value={condition} onChange={(event) => setCondition(event.target.value)} placeholder="Trầy xước, nứt kính, cấn móp..." /></label>
        <p className="muted small">Bằng chứng ảnh giúp bảo vệ khách hàng và trung tâm trong toàn bộ quá trình sửa chữa.</p>
      </aside>
    </form>
  </>;
}

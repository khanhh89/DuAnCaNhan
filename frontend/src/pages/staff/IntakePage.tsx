import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  ScanLine,
  Search,
  Smartphone,
  Trash2,
  User,
  Video,
  Wrench,
  X,
} from "lucide-react";
import {
  createCustomer,
  createDevice,
  listCustomerDevices,
  listCustomers,
} from "../../api/directory";
import { submitIntake } from "../../api/intake";
import type { Customer, Device, TicketView } from "../../api/types";
import DeviceWireframePin from "../../components/DeviceWireframePin";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileSize = 10 * 1024 * 1024;

const PRIORITY_OPTIONS: Array<{
  value: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  label: string;
  badge: string;
}> = [
  { value: "LOW", label: "Thấp", badge: "border-slate-200 text-slate-600 bg-slate-50" },
  { value: "NORMAL", label: "Bình thường", badge: "border-sky-200 text-sky-700 bg-sky-50" },
  { value: "HIGH", label: "Ưu tiên cao", badge: "border-amber-200 text-amber-700 bg-amber-50" },
  { value: "URGENT", label: "Khẩn cấp", badge: "border-rose-200 text-rose-700 bg-rose-50" },
];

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
  const [showDevicePassword, setShowDevicePassword] = useState(false);
  const [issueDescription, setIssueDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "NORMAL" | "HIGH" | "URGENT">("NORMAL");

  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [creatingCustomer, setCreatingCustomer] = useState(false);
  const [creatingDevice, setCreatingDevice] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<TicketView | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const previews = useMemo(
    () => files.map((f) => ({ name: f.name, size: f.size, url: URL.createObjectURL(f) })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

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
    }, 3000);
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
    const phone = customerQuery.replace(/\D/g, "");
    if (!customerName.trim() || !/^0\d{9}$/.test(phone)) {
      setCustomerError("Vui lòng nhập họ tên và số điện thoại hợp lệ (10 số, bắt đầu bằng 0).");
      return;
    }
    setCreatingCustomer(true);
    try {
      const created = await createCustomer({
        fullName: customerName.trim(),
        phone,
        email: customerEmail.trim() || undefined,
      });
      setSelectedCustomer(created);
      setCustomerMatches([]);
      setCustomerName("");
      setCustomerEmail("");
    } catch (cause) {
      setCustomerError(messageOf(cause, "Không thể tạo khách hàng mới."));
    } finally {
      setCreatingCustomer(false);
    }
  }

  async function addDevice() {
    if (!selectedCustomer) {
      setError("Vui lòng chọn hoặc tạo khách hàng trước khi thêm thiết bị.");
      return;
    }
    if (!imei.trim() && !serialNumber.trim()) {
      setError("Vui lòng nhập ít nhất IMEI hoặc Serial Number của thiết bị.");
      return;
    }
    setError("");
    setCreatingDevice(true);
    try {
      const created = await createDevice({
        customerId: selectedCustomer.id,
        deviceType,
        brand: brand.trim() || undefined,
        model: model.trim() || undefined,
        imei: imei.trim() || undefined,
        serialNumber: serialNumber.trim() || undefined,
        color: color.trim() || undefined,
        conditionNote: condition.trim() || undefined,
      });
      setDevices((prev) => [created, ...prev]);
      setSelectedDeviceId(created.id);
      setBrand("");
      setModel("");
      setImei("");
      setSerialNumber("");
      setColor("");
    } catch (cause) {
      setError(messageOf(cause, "Không thể tạo thiết bị."));
    } finally {
      setCreatingDevice(false);
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }

  async function openCamera() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Trình duyệt không hỗ trợ bật camera trực tiếp.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setError("Không thể truy cập camera. Vui lòng cấp quyền camera cho trình duyệt.");
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" });
        setFiles((prev) => [...prev, file]);
        stopCamera();
      },
      "image/jpeg",
      0.9,
    );
  }

  function handleFileSelect(selected: FileList | null) {
    if (!selected) return;
    const valid: File[] = [];
    for (const file of Array.from(selected)) {
      if (!allowedTypes.has(file.type)) {
        setError("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
        continue;
      }
      if (file.size > maxFileSize) {
        setError(`Ảnh "${file.name}" vượt quá giới hạn 10MB.`);
        continue;
      }
      valid.push(file);
    }
    if (valid.length > 0) {
      setError("");
      setFiles((prev) => [...prev, ...valid]);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (!selectedCustomer) {
      setError("Vui lòng chọn hoặc tạo khách hàng.");
      return;
    }
    if (!selectedDeviceId) {
      setError("Vui lòng chọn hoặc thêm thiết bị cần sửa.");
      return;
    }
    if (!issueDescription.trim()) {
      setError("Vui lòng nhập mô tả lỗi thiết bị.");
      return;
    }
    if (files.length === 0) {
      setError("Vui lòng chụp/tải lên ít nhất 1 ảnh bằng chứng tiếp nhận.");
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await submitIntake({
        customerId: selectedCustomer.id,
        deviceId: selectedDeviceId,
        issueDescription: issueDescription.trim(),
        initialCondition: condition.trim() || undefined,
        accessories: accessories.trim() || undefined,
        devicePassword: devicePassword || undefined,
        priority,
        evidenceFiles: files,
      });
      setSuccess(ticket);
      setIssueDescription("");
      setCondition("");
      setAccessories("");
      setDevicePassword("");
      setFiles([]);
    } catch (cause) {
      setError(messageOf(cause, "Không thể tạo phiếu tiếp nhận."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#146c60] flex items-center justify-center">
            <ScanLine size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">Tiếp nhận thiết bị sửa chữa</h1>
            <p className="text-xs text-slate-500">
              Tra cứu khách hàng, ghi nhận ngoại quan, chụp ảnh bằng chứng và phát hành phiếu sửa chữa
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className={`px-2.5 py-1 rounded-full border ${selectedCustomer ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
            1. Khách hàng
          </span>
          <span className={`px-2.5 py-1 rounded-full border ${selectedDeviceId ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
            2. Thiết bị
          </span>
          <span className={`px-2.5 py-1 rounded-full border ${files.length > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
            3. Bằng chứng
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>
              Tạo phiếu tiếp nhận thành công! Mã phiếu:{" "}
              <strong className="font-mono text-emerald-950">{success.ticketCode}</strong>
            </span>
          </div>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 space-y-4">
          {/* 1. CUSTOMER */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <User size={15} className="text-[#146c60]" />
                1. Thông tin khách hàng
              </h2>
              {selectedCustomer && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(null);
                    setCustomerQuery("");
                  }}
                  className="text-xs font-bold text-[#c84b11] hover:underline cursor-pointer"
                >
                  Đổi khách hàng
                </button>
              )}
            </div>

            {customerError && (
              <p className="text-xs text-rose-600 font-semibold">{customerError}</p>
            )}

            {selectedCustomer ? (
              <div className="p-3 rounded-lg bg-teal-50/60 border border-teal-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-extrabold text-slate-900">{selectedCustomer.fullName}</div>
                  <div className="text-slate-600 mt-0.5">
                    SĐT: <span className="font-mono font-bold">{selectedCustomer.phone}</span>
                    {selectedCustomer.email ? ` • ${selectedCustomer.email}` : ""}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  Đã chọn
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={customerQuery}
                    onChange={(e) => setCustomerQuery(e.target.value)}
                    placeholder="Nhập SĐT (VD: 0988...) hoặc tên khách hàng để tìm..."
                    className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#146c60]"
                  />
                  {searchLoading && (
                    <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />
                  )}
                </div>

                {customerMatches.length > 0 && (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {customerMatches.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span className="font-bold text-slate-900">{c.fullName}</span>
                        <span className="font-mono text-slate-600">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Hoặc tạo nhanh khách hàng mới</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Họ và tên khách hàng *"
                      className="h-9 px-3 rounded-lg border border-slate-200"
                    />
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email (tùy chọn)"
                      className="h-9 px-3 rounded-lg border border-slate-200"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={creatingCustomer}
                    onClick={() => void addCustomer()}
                    className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Plus size={13} />
                    {creatingCustomer ? "Đang tạo..." : "Tạo khách hàng mới"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 2. DEVICE */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Smartphone size={15} className="text-[#146c60]" />
              2. Thông tin thiết bị
            </h2>

            {selectedCustomer && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Thiết bị đã lưu của khách hàng {devicesLoading ? "(đang tải...)" : `(${devices.length})`}
                </label>
                <select
                  value={selectedDeviceId}
                  onChange={(e) => setSelectedDeviceId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs bg-white"
                >
                  <option value="">-- Chọn thiết bị hoặc thêm mới bên dưới --</option>
                  {devices.map((d) => (
                    <option key={d.id} value={d.id}>
                      {[d.brand, d.model, d.imei || d.serialNumber].filter(Boolean).join(" • ")}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase">Thêm thiết bị mới</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="PHONE">Điện thoại</option>
                  <option value="LAPTOP">Laptop</option>
                  <option value="TABLET">Máy tính bảng</option>
                  <option value="WATCH">Đồng hồ thông minh</option>
                  <option value="OTHER">Khác</option>
                </select>
                <input
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Hãng (Apple, Samsung...)"
                  className="h-9 px-3 rounded-lg border border-slate-200"
                />
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Model (iPhone 15 Pro...)"
                  className="h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={imei}
                  onChange={(e) => setImei(e.target.value)}
                  placeholder="IMEI"
                  className="h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
                <input
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  placeholder="Serial Number"
                  className="h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
                <input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="Màu sắc"
                  className="h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <button
                type="button"
                disabled={creatingDevice || !selectedCustomer}
                onClick={() => void addDevice()}
                className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Plus size={13} />
                {creatingDevice ? "Đang thêm..." : "Lưu thiết bị mới"}
              </button>
            </div>
          </div>

          {/* 3. ISSUE & PRIORITY */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3 text-xs">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Wrench size={15} className="text-[#146c60]" />
              3. Mô tả lỗi & Bàn giao phụ kiện
            </h2>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Mức độ ưu tiên</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    className={`h-8 rounded-lg border text-xs font-bold cursor-pointer transition-all ${
                      priority === opt.value
                        ? `${opt.badge} ring-2 ring-[#146c60]/30`
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Mô tả lỗi khách báo *</label>
              <textarea
                rows={3}
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="VD: Vỡ mặt kính màn hình, cảm ứng chập chờn..."
                className="w-full p-3 rounded-lg border border-slate-200 focus:outline-none focus:border-[#146c60]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phụ kiện đi kèm</label>
                <input
                  value={accessories}
                  onChange={(e) => setAccessories(e.target.value)}
                  placeholder="VD: Sạc, ốp lưng, khay SIM..."
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mật khẩu / PIN mở khóa</label>
                <div className="relative">
                  <input
                    type={showDevicePassword ? "text" : "password"}
                    value={devicePassword}
                    onChange={(e) => setDevicePassword(e.target.value)}
                    placeholder="Tùy chọn (được mã hóa)"
                    className="w-full h-9 pl-3 pr-9 rounded-lg border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDevicePassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showDevicePassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              4. Ngoại quan & Ảnh bằng chứng *
            </h2>
            <DeviceWireframePin />
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ghi chú tình trạng ngoại quan</label>
              <textarea
                rows={2}
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="VD: Trầy góc dưới phải, nứt nhẹ kính lưng..."
                className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#146c60]"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void openCamera()}
                  className="h-16 rounded-xl border-2 border-dashed border-[#146c60]/50 hover:border-[#146c60] bg-teal-50/40 flex flex-col items-center justify-center gap-1 text-xs font-bold text-[#146c60] cursor-pointer transition-colors"
                >
                  <Video size={17} />
                  <span>Bật Camera chụp ảnh</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="h-16 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#146c60] bg-slate-50/70 flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-600 cursor-pointer transition-colors"
                >
                  <Camera size={17} className="text-[#146c60]" />
                  <span>Chọn ảnh từ máy (≤ 10MB)</span>
                </button>
              </div>

              {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {previews.map((p, idx) => (
                    <div key={p.url} className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                      <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 p-1 rounded bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Xóa ảnh"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-xl bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-extrabold tracking-wide cursor-pointer disabled:opacity-50 shadow-sm"
            >
              {submitting ? "Đang tạo phiếu tiếp nhận..." : "Xác nhận & Tạo phiếu tiếp nhận"}
            </button>
          </div>
        </div>
      </form>
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-lg overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">Chụp ảnh tiếp nhận thiết bị</h3>
              <button
                type="button"
                onClick={stopCamera}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="bg-black aspect-video w-full">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            </div>
            <div className="p-3 flex justify-end gap-2 bg-slate-50">
              <button
                type="button"
                onClick={stopCamera}
                className="h-9 px-4 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={capturePhoto}
                className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Camera size={14} /> Chụp ảnh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { FormEvent, useState } from "react";
import { Camera, ScanLine } from "lucide-react";
import { api } from "../../api/client";
import DeviceWireframePin from "../../components/DeviceWireframePin";

export default function IntakePage() {
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      await api.post("/tickets", Object.fromEntries(values.entries()));
      setMessage("Đã tạo phiếu tiếp nhận thành công.");
    } catch {
      setMessage("Chưa thể lưu phiếu. Kiểm tra API, dữ liệu bắt buộc và ảnh bằng chứng.");
    }
  }
  return <><div className="page-heading"><div><span className="eyebrow">NGHIỆP VỤ / TIẾP NHẬN</span><h1>Tiếp nhận thiết bị</h1><p>Ghi nhận khách hàng, tình trạng thiết bị và bằng chứng ban đầu.</p></div></div>
    {message && <div className="inline-notice" role="status">{message}</div>}
    <form className="intake-layout" onSubmit={submit}><div className="panel form-panel"><h2>Thông tin tiếp nhận</h2><div className="form-grid"><label>Số điện thoại khách hàng<input name="customerPhone" placeholder="0912 345 678" required /></label><label>Họ tên khách hàng<input name="customerName" placeholder="Nguyễn Văn An" required /></label><label>Loại thiết bị<select name="category"><option>Điện thoại</option><option>Laptop</option><option>Máy tính bảng</option><option>Thiết bị gia dụng</option></select></label><label>Hãng & model<input name="deviceModel" placeholder="Apple iPhone 15 Pro" required /></label><label>IMEI / Serial<input name="serialImei" placeholder="Quét hoặc nhập mã thiết bị" /><button type="button" className="scan-button"><ScanLine size={15} /> OCR từ ảnh</button></label><label>Độ ưu tiên<select name="priority"><option>NORMAL</option><option>HIGH</option><option>URGENT</option><option>LOW</option></select></label><label className="full-span">Mô tả lỗi khách hàng<input name="issueDescription" placeholder="Mô tả triệu chứng và bối cảnh phát sinh..." required /></label><label className="full-span">Phụ kiện đi kèm<input name="accessories" placeholder="Ốp lưng, cáp sạc..." /></label></div><div className="evidence-upload"><Camera size={19} /><div><b>Ảnh hiện trạng ban đầu <span className="required">*</span></b><small>Tối đa 10MB/ảnh · JPG, PNG, WEBP</small></div><input type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Tải ảnh bằng chứng" required /></div><button className="button button-primary">Tạo phiếu tiếp nhận</button></div>
      <aside className="panel condition-panel"><h2>Ghi nhận hiện trạng</h2><DeviceWireframePin /><label>Ghi chú ngoại quan<textarea rows={4} placeholder="Trầy xước, nứt kính, cấn móp..." /></label><p className="muted small">Bằng chứng ảnh giúp bảo vệ khách hàng và trung tâm trong toàn bộ quá trình sửa chữa.</p></aside>
    </form></>;
}

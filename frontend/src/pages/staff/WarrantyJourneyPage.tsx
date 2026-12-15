import { useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import DeviceQrPassport from "../../components/DeviceQrPassport";

export default function WarrantyJourneyPage() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  return <><div className="page-heading"><div><span className="eyebrow">HẬU MÃI / F12 · F13 · F20</span><h1>Bảo hành & hành trình thiết bị</h1><p>Tra cứu hiệu lực bảo hành và toàn bộ lịch sử xử lý thiết bị.</p></div></div>
    <section className="panel warranty-search"><span className="feature-icon blue-bg"><ShieldCheck size={20} /></span><div><h2>Kiểm tra bảo hành</h2><p className="muted">Tra cứu bằng IMEI, Serial hoặc mã Device Passport.</p></div><form onSubmit={(event) => { event.preventDefault(); setSearched(true); }}><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập IMEI / Serial..." required /><button className="button button-primary"><Search size={16} /> Kiểm tra</button></form></section>
    {searched && <div className="inline-notice" role="status">Đã gửi yêu cầu tra cứu cho <b>{query}</b>. Kết quả bảo hành sẽ hiển thị sau khi kết nối API.</div>}
    <section className="panel journey-panel"><div className="panel-heading"><div><h2>Device Journey Passport</h2><p>Lịch sử minh bạch xuyên suốt vòng đời thiết bị.</p></div><button className="button button-outline">Xuất hành trình</button></div>
      <DeviceQrPassport token="demo-device-passport" brand="Apple" model="iPhone 14 Pro" />
      <div className="timeline journey-timeline"><div className="timeline-row"><span className="timeline-dot" /><div><strong>Đã tiếp nhận thiết bị · SRV-261211-0024</strong><small>Hà Đông · 11/12/2026, 09:14</small></div></div><div className="timeline-row"><span className="timeline-dot" /><div><strong>Đã ghi nhận bằng chứng hiện trạng</strong><small>4 ảnh · màn hình xước nhẹ cạnh trái</small></div></div><div className="timeline-row"><span className="timeline-dot pending" /><div><strong>Đang kiểm tra kỹ thuật</strong><small>KTV Nguyễn Minh Anh · đang thực hiện</small></div></div></div>
    </section></>;
}

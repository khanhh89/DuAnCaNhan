import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";

export default function DeviceQrPassport({ token, brand, model }: { token: string; brand: string; model: string }) {
  const url = `${window.location.origin}/tra-cuu?device=${encodeURIComponent(token)}`;
  return <div className="passport-card"><div><span className="eyebrow">DEVICE PASSPORT</span><h3>{brand} {model}</h3><p className="muted">Quét mã để xem hành trình và lịch sử bảo hành thiết bị.</p><Link className="text-link" to={`/tra-cuu?device=${encodeURIComponent(token)}`}>Mở hồ sơ thiết bị →</Link></div><QRCodeSVG value={url} size={112} level="M" /></div>;
}

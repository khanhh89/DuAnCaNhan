import { useState } from "react";

export default function VietQrModal({ amount, ticketCode, onClose }: { amount: number; ticketCode: string; onClose: () => void }) {
  const [qrUnavailable, setQrUnavailable] = useState(false);
  const bankId = import.meta.env.VITE_VIETQR_BANK_ID ?? "970436";
  const account = import.meta.env.VITE_VIETQR_ACCOUNT_NO ?? "0123456789";
  const accountName = import.meta.env.VITE_VIETQR_ACCOUNT_NAME ?? "REPAIRHUB";
  const qrUrl = `https://img.vietqr.io/image/${bankId}-${account}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(ticketCode)}&accountName=${encodeURIComponent(accountName)}`;
  return <div className="modal-backdrop" role="presentation" onClick={onClose}><section className="modal-card" role="dialog" aria-modal="true" aria-label="Thanh toán VietQR" onClick={(event) => event.stopPropagation()}>
    <button className="modal-close" onClick={onClose} aria-label="Đóng">×</button><span className="eyebrow">THANH TOÁN AN TOÀN</span><h2>Quét mã VietQR</h2>
    <div className="vietqr-image">{qrUnavailable ? <span className="muted small">Không tải được mã QR. Vui lòng thử lại sau.</span> : <img src={qrUrl} alt={`VietQR thanh toán phiếu ${ticketCode}`} onError={() => setQrUnavailable(true)} />}</div>
    <strong className="payment-amount">{amount.toLocaleString("vi-VN")} ₫</strong><p>Nội dung chuyển khoản: <b>{ticketCode}</b></p>
    <p className="muted small">Trạng thái thanh toán sẽ cập nhật sau khi hệ thống nhận webhook từ ngân hàng.</p>
  </section></div>;
}

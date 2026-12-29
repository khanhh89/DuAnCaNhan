import { Printer, QrCode, X } from "lucide-react";
import type { Customer, Device, TicketView } from "../api/types";

export type IntakeReceiptData = {
  ticket: TicketView;
  customer: Customer;
  device?: Device;
  issueDescription: string;
  initialCondition?: string;
  accessories?: string;
};

export default function IntakeReceiptModal({
  data,
  onClose,
}: {
  data: IntakeReceiptData | null;
  onClose: () => void;
}) {
  if (!data) return null;

  const { ticket, customer, device, issueDescription, initialCondition, accessories } = data;
  const phoneLast4 = customer.phone.slice(-4);
  const trackingUrl = `${window.location.origin}/tra-cuu?ticket=${encodeURIComponent(ticket.ticketCode)}&phone=${encodeURIComponent(phoneLast4)}`;
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(trackingUrl)}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 print:bg-white print:p-0">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl print:shadow-none print:border-0 print:max-h-none print:rounded-none">
        {/* Top Action Bar (hidden when printing) */}
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <span className="text-xs font-extrabold text-slate-800">
            Biên nhận & Hóa đơn tiếp nhận sửa chữa
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-8 px-3.5 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={14} /> In hóa đơn
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 space-y-5 text-xs text-slate-800">
          {/* Brand Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-[#146c60]">
            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#146c60]">
                REPAIRHUB ENTERPRISE
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Trung tâm Bảo hành & Sửa chữa Thiết bị Công nghệ
              </div>
              <div className="text-[11px] text-slate-500">
                Hotline: 1900 6868 • Website: repairhub.vn
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-sm font-extrabold uppercase text-slate-900">
                Biên nhận sửa chữa
              </div>
              <div className="font-mono text-sm font-extrabold text-[#c84b11] mt-0.5">
                #{ticket.ticketCode}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Ngày tiếp nhận: {new Date(ticket.receivedAt).toLocaleString("vi-VN")}
              </div>
            </div>
          </div>

          {/* Customer & Device Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Thông tin khách hàng
              </div>
              <div className="font-extrabold text-slate-900 text-sm">{customer.fullName}</div>
              <div>
                Số điện thoại: <span className="font-mono font-bold">{customer.phone}</span>
              </div>
              {customer.email && <div>Email: {customer.email}</div>}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Thông tin thiết bị
              </div>
              <div className="font-extrabold text-slate-900 text-sm">
                {[device?.brand, device?.model].filter(Boolean).join(" ") || "Thiết bị sửa chữa"}
              </div>
              <div>
                IMEI / Serial:{" "}
                <span className="font-mono font-bold">
                  {device?.imei || device?.serialNumber || "—"}
                </span>
              </div>
              <div>
                Mức độ ưu tiên: <span className="font-bold">{ticket.priority}</span>
              </div>
            </div>
          </div>

          {/* Issue & Condition */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-100 px-3.5 py-2 font-extrabold text-[11px] uppercase text-slate-600">
              Chi tiết tiếp nhận & Tình trạng máy
            </div>
            <div className="p-3.5 space-y-2">
              <div>
                <span className="font-bold text-slate-700">Mô tả lỗi khách báo: </span>
                <span>{issueDescription}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Tình trạng ngoại quan: </span>
                <span>{initialCondition || "Bình thường"}</span>
              </div>
              <div>
                <span className="font-bold text-slate-700">Phụ kiện đi kèm: </span>
                <span>{accessories || "Không có"}</span>
              </div>
            </div>
          </div>

          {/* QR Tracking & Terms */}
          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-teal-200 bg-teal-50/40">
            <div className="space-y-1">
              <div className="font-extrabold text-[#146c60] flex items-center gap-1.5">
                <QrCode size={14} /> Quét mã QR để theo dõi tiến độ trực tuyến
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Quý khách có thể quét mã QR bên cạnh hoặc truy cập mục <strong>Tra cứu</strong> với
                mã phiếu <strong className="font-mono">{ticket.ticketCode}</strong> và 4 số cuối SĐT{" "}
                <strong className="font-mono">{phoneLast4}</strong>.
              </p>
            </div>
            <img
              src={qrImgUrl}
              alt={`QR ${ticket.ticketCode}`}
              className="w-24 h-24 rounded-lg border border-slate-200 bg-white p-1 shrink-0"
            />
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-6 pt-4 text-center">
            <div>
              <div className="font-extrabold text-slate-800">Khách hàng</div>
              <div className="text-[11px] text-slate-400">(Ký & ghi rõ họ tên)</div>
              <div className="h-16" />
            </div>
            <div>
              <div className="font-extrabold text-slate-800">Nhân viên tiếp nhận</div>
              <div className="text-[11px] text-slate-400">(Ký & ghi rõ họ tên)</div>
              <div className="h-16" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

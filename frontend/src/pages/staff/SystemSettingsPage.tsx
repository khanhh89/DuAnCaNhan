import { useState } from "react";
import {
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Save,
  ShieldCheck,
} from "lucide-react";

type SettingsTab = "GENERAL" | "SLA" | "INTEGRATIONS" | "SECURITY";

export default function SystemSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("GENERAL");
  const [savedNotice, setSavedNotice] = useState(false);

  // Tab 1: General
  const [brandName, setBrandName] = useState("RepairHub Enterprise");
  const [hotline, setHotline] = useState("1900 6868");
  const [supportEmail, setSupportEmail] = useState("hotro@repairhub.vn");
  const [ticketPrefix, setTicketPrefix] = useState("SC-2026-");
  const [warrantyPrefix, setWarrantyPrefix] = useState("BH-2026-");
  const [currency, setCurrency] = useState("VND");

  // Tab 2: SLA & Warranty
  const [slaTargetPct, setSlaTargetPct] = useState("95.0");
  const [normalSlaHours, setNormalSlaHours] = useState("24");
  const [urgentSlaHours, setUrgentSlaHours] = useState("4");
  const [defaultWarrantyMonths, setDefaultWarrantyMonths] = useState("6");
  const [autoEscalateMinutes, setAutoEscalateMinutes] = useState("30");

  // Tab 3: Integrations
  const [apiBaseUrl, setApiBaseUrl] = useState("https://repairhub-backend-mqnd.onrender.com/api");
  const [vietQrBank, setVietQrBank] = useState("MBBank");
  const [vietQrAccount, setVietQrAccount] = useState("0988123456");
  const [vietQrAccountName, setVietQrAccountName] = useState("CONG TY TNHH REPAIRHUB VN");
  const [webhookEnabled, setWebhookEnabled] = useState(true);

  // Tab 4: Notifications & Security
  const [smsNotify, setSmsNotify] = useState(true);
  const [zaloNotify, setZaloNotify] = useState(true);
  const [auditLogEnabled, setAuditLogEnabled] = useState(true);
  const [strongPasswordRequired, setStrongPasswordRequired] = useState(true);
  const [jwtExpireMinutes, setJwtExpireMinutes] = useState("1440");

  function handleSave() {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="space-y-4">
      {/* HEADER BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-extrabold text-slate-900">
            Cài đặt chung hệ thống RepairHub
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Cấu hình thông tin chuỗi, chuẩn SLA, tích hợp VietQR Webhook và bảo mật nội bộ.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <CheckCircle2 size={14} /> Đã lưu cấu hình
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <Save size={14} />
            Lưu thay đổi
          </button>
        </div>
      </div>

      {/* MAIN GRID: TABS SIDEBAR (3 COLS) + FORM PANEL (9 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-2 shadow-2xs space-y-1">
          {(
            [
              { id: "GENERAL", label: "Thông tin chuỗi", icon: Building2 },
              { id: "SLA", label: "Chính sách SLA & BH", icon: Clock },
              { id: "INTEGRATIONS", label: "VietQR & Kết nối API", icon: CreditCard },
              { id: "SECURITY", label: "Thông báo & Bảo mật", icon: ShieldCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-teal-50 text-[#146c60] border border-teal-200"
                    : "text-slate-600 hover:bg-slate-50 border border-transparent"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-9 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
          {/* TAB 1: GENERAL */}
          {activeTab === "GENERAL" && (
            <div className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Thông tin chuỗi &amp; Quy tắc đánh mã
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Hiển thị trên biên nhận tiếp nhận, hóa đơn điện tử và cổng tra cứu khách hàng.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Tên hệ thống</label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Hotline tổng đài
                  </label>
                  <input
                    type="text"
                    value={hotline}
                    onChange={(e) => setHotline(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Email hỗ trợ</label>
                  <input
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Đơn vị tiền tệ</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    <option value="VND">VND (đ)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Tiền tố mã phiếu sửa chữa
                  </label>
                  <input
                    type="text"
                    value={ticketPrefix}
                    onChange={(e) => setTicketPrefix(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Tiền tố mã tem bảo hành
                  </label>
                  <input
                    type="text"
                    value={warrantyPrefix}
                    onChange={(e) => setWarrantyPrefix(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SLA */}
          {activeTab === "SLA" && (
            <div className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Chính sách SLA &amp; Bảo hành mặc định (F14 / F15)
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Áp dụng làm ngưỡng cảnh báo tự động trên Dashboard Tổng quan và bảng Kanban.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Mục tiêu đúng hạn SLA toàn chuỗi (%)
                  </label>
                  <input
                    type="text"
                    value={slaTargetPct}
                    onChange={(e) => setSlaTargetPct(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Cảnh báo sớm trước hạn (phút)
                  </label>
                  <input
                    type="number"
                    value={autoEscalateMinutes}
                    onChange={(e) => setAutoEscalateMinutes(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    SLA phiếu tiêu chuẩn (giờ)
                  </label>
                  <input
                    type="number"
                    value={normalSlaHours}
                    onChange={(e) => setNormalSlaHours(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    SLA phiếu khẩn / VIP (giờ)
                  </label>
                  <input
                    type="number"
                    value={urgentSlaHours}
                    onChange={(e) => setUrgentSlaHours(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Thời hạn bảo hành mặc định (tháng)
                  </label>
                  <input
                    type="number"
                    value={defaultWarrantyMonths}
                    onChange={(e) => setDefaultWarrantyMonths(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: INTEGRATIONS */}
          {activeTab === "INTEGRATIONS" && (
            <div className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Tích hợp VietQR &amp; Kết nối Backend API
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Cấu hình tài khoản nhận chuyển khoản VietQR và endpoint backend Render.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    Backend API Base URL
                  </label>
                  <input
                    type="text"
                    value={apiBaseUrl}
                    onChange={(e) => setApiBaseUrl(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono focus:border-[#146c60] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Ngân hàng</label>
                    <input
                      type="text"
                      value={vietQrBank}
                      onChange={(e) => setVietQrBank(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Số tài khoản</label>
                    <input
                      type="text"
                      value={vietQrAccount}
                      onChange={(e) => setVietQrAccount(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono focus:border-[#146c60] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      Tên chủ tài khoản
                    </label>
                    <input
                      type="text"
                      value={vietQrAccountName}
                      onChange={(e) => setVietQrAccountName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                    />
                  </div>
                </div>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <div>
                    <div className="font-bold text-slate-900">
                      Tự động gạch nợ qua VietQR Webhook
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Tự chuyển trạng thái phiếu thanh toán sang &quot;Đã đối soát&quot; khi khớp mã.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={webhookEnabled}
                    onChange={(e) => setWebhookEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#146c60]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 4: SECURITY & NOTIFICATIONS */}
          {activeTab === "SECURITY" && (
            <div className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-100">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Bell size={15} className="text-[#146c60]" />
                  Thông báo tự động &amp; Bảo mật phiên đăng nhập
                </h2>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    label: "Gửi SMS cập nhật tiến độ cho khách hàng",
                    desc: "Tự động gửi mã phiếu và thông báo khi chuyển sang bước báo giá / hoàn tất QC.",
                    checked: smsNotify,
                    onChange: setSmsNotify,
                  },
                  {
                    label: "Gửi thông báo qua Zalo ZNS",
                    desc: "Kèm link tra cứu trực tuyến và mã QR Hộ chiếu bảo hành.",
                    checked: zaloNotify,
                    onChange: setZaloNotify,
                  },
                  {
                    label: "Ghi nhật ký kiểm toán toàn hệ thống (F20 Audit Log)",
                    desc: "Lưu lại mọi thao tác duyệt xuất kho, đối soát tiền và thay đổi phân quyền.",
                    checked: auditLogEnabled,
                    onChange: setAuditLogEnabled,
                  },
                  {
                    label: "Bắt buộc mật khẩu phức tạp cho tài khoản nhân sự",
                    desc: "Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.",
                    checked: strongPasswordRequired,
                    onChange: setStrongPasswordRequired,
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => item.onChange(e.target.checked)}
                      className="w-4 h-4 accent-[#146c60] shrink-0"
                    />
                  </label>
                ))}
              </div>

              <div className="pt-2 max-w-xs">
                <label className="block font-bold text-slate-700 mb-1.5">
                  Thời gian hết hạn phiên JWT (phút)
                </label>
                <input
                  type="number"
                  value={jwtExpireMinutes}
                  onChange={(e) => setJwtExpireMinutes(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
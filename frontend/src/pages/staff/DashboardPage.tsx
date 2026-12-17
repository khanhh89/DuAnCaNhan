import { Activity, AlertTriangle } from "lucide-react";

const BRANCH_ROWS = [
  {
    name: "Chi nhánh Hà Đông",
    tickets: 542,
    sla: "96.2%",
    rework: "1.1%",
    status: "Hoạt động tốt",
    statusTone: "good" as const,
    revenueBar: 480,
    doneBar: 400,
    shortLabel: "Chi nhánh\nHà Đông",
  },
  {
    name: "Chi nhánh Cầu Giấy (Master Hub)",
    tickets: 489,
    sla: "95.8%",
    rework: "1.6%",
    status: "Hoạt động tốt",
    statusTone: "good" as const,
    revenueBar: 430,
    doneBar: 385,
    shortLabel: "Chi nhánh\nCầu Giấy",
  },
  {
    name: "Chi nhánh Đống Đa",
    tickets: 264,
    sla: "94.8%",
    rework: "1.5%",
    status: "Đạt chuẩn",
    statusTone: "ok" as const,
    revenueBar: 270,
    doneBar: 215,
    shortLabel: "Chi nhánh\nĐống Đa",
  },
  {
    name: "Chi nhánh Thanh Xuân",
    tickets: 133,
    sla: "93.5%",
    rework: "1.9%",
    status: "Cảnh báo SLA",
    statusTone: "warn" as const,
    revenueBar: 165,
    doneBar: 118,
    shortLabel: "Chi nhánh\nThanh Xuân",
  },
];

const AUDIT_LOGS = [
  {
    time: "10:45",
    color: "bg-[#146c60]",
    text: "Admin Đào Xuân Khánh duyệt xuất kho liên trạm: 15 màn hình Cầu Giấy → Hà Đông.",
  },
  {
    time: "09:30",
    color: "bg-[#c84b11]",
    text: "Hệ thống tự động gạch nợ 4.450.000đ qua VietQR Webhook cho phiếu #SC-2026-0412.",
  },
  {
    time: "08:15",
    color: "bg-[#0ea5e9]",
    text: "Cập nhật phân quyền: Thêm KTV Nguyễn Hoàng Nam vào chi nhánh Đống Đa (F02).",
  },
  {
    time: "07:45",
    color: "bg-[#d97706]",
    text: "Hệ thống gửi báo cáo SLA ngày 16/12/2026 cho Ban giám đốc.",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      {/* ROW 1: 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Doanh thu toàn chuỗi
          </div>
          <div className="flex items-end justify-between gap-2 my-1.5">
            <div className="text-[22px] font-extrabold text-slate-900 tracking-tight leading-none">
              1.248.500.000 đ
            </div>
            <svg viewBox="0 0 64 24" className="w-16 h-6 shrink-0" fill="none">
              <path
                d="M2 18 L14 14 L26 16 L38 8 L50 11 L62 3"
                stroke="#146c60"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold">
            +14.2% so với tháng trước
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng phiếu tiếp nhận
          </div>
          <div className="text-[22px] font-extrabold text-slate-900 tracking-tight my-1.5 leading-none">
            1,428 phiếu
          </div>
          <div className="text-[11px] text-slate-500">
            Đã hoàn thành: <strong className="text-slate-800">1,294 (90.6%)</strong> • Đang xử
            lý: <strong className="text-slate-800">134</strong>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Tỷ lệ đúng hạn SLA (F14)
              </div>
              <div className="text-[22px] font-extrabold text-slate-900 tracking-tight my-1.5 leading-none">
                95.4%
              </div>
            </div>
            <svg viewBox="0 0 36 36" className="w-11 h-11 shrink-0 -rotate-90">
              <circle cx="18" cy="18" r="14" fill="none" stroke="#e2e8f0" strokeWidth="4" />
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="#146c60"
                strokeWidth="4"
                strokeDasharray="88"
                strokeDashoffset="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="text-[11px] text-slate-500">
            Mục tiêu ≥95.0% •{" "}
            <span className="text-emerald-700 font-semibold">Đạt chuẩn SLA toàn chuỗi</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tỷ lệ bảo hành lại (Rework Rate)
          </div>
          <div className="text-[22px] font-extrabold text-slate-900 tracking-tight my-1.5 leading-none">
            1.45%
          </div>
          <div className="text-[11px] text-slate-500">
            Ngưỡng an toàn &lt; 3% • Chi nhánh Hà Đông thấp nhất: 1.1%
          </div>
        </div>
      </div>

      {/* ROW 2: BRANCH PERFORMANCE + SYSTEM HEALTH */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: HIỆU SUẤT VẬN HÀNH THEO CHI NHÁNH (7 cols) */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900">
              Hiệu suất vận hành theo chi nhánh
            </h2>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#146c60]" /> Doanh thu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#c84b11]" /> Phiếu hoàn thành
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Table */}
            <div className="lg:col-span-6 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10.5px] font-bold text-slate-500">
                    <th className="py-2 pr-2">Chi nhánh</th>
                    <th className="py-2 px-1.5 text-right">Đạt SLA</th>
                    <th className="py-2 px-1.5 text-right">Rework</th>
                    <th className="py-2 pl-2 text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BRANCH_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td className="py-2.5 pr-2">
                        <div className="font-bold text-slate-800 leading-tight">{row.name}</div>
                        <div className="text-[10.5px] text-slate-500">{row.tickets} phiếu</div>
                      </td>
                      <td className="py-2.5 px-1.5 text-right font-semibold text-slate-700">
                        {row.sla}
                      </td>
                      <td className="py-2.5 px-1.5 text-right text-slate-600">{row.rework}</td>
                      <td className="py-2.5 pl-2 text-right">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10.5px] font-bold whitespace-nowrap ${
                            row.statusTone === "good"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : row.statusTone === "ok"
                                ? "bg-sky-50 text-sky-700 border border-sky-200"
                                : "bg-amber-50 text-[#c84b11] border border-amber-200"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Grouped Bar Chart */}
            <div className="lg:col-span-6 h-[210px] flex flex-col justify-end pt-2">
              <div className="flex-1 flex items-end justify-around gap-3 border-l border-b border-slate-200 pl-3 pb-2 relative">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    style={{ bottom: `${i * 25}%` }}
                    className="absolute inset-x-0 border-t border-dashed border-slate-100 pointer-events-none"
                  />
                ))}

                {BRANCH_ROWS.map((row) => {
                  const revPct = Math.round((row.revenueBar / 520) * 100);
                  const donePct = Math.round((row.doneBar / 520) * 100);
                  return (
                    <div
                      key={row.name}
                      className="relative z-10 flex flex-col items-center gap-1.5 h-full justify-end flex-1"
                    >
                      <div className="flex items-end gap-1 h-full w-full justify-center">
                        <div
                          style={{ height: `${revPct}%` }}
                          className="w-3.5 sm:w-4 rounded-t bg-[#146c60] transition-all"
                          title={`Doanh thu: ${row.name}`}
                        />
                        <div
                          style={{ height: `${donePct}%` }}
                          className="w-3.5 sm:w-4 rounded-t bg-[#c84b11] transition-all"
                          title={`Phiếu hoàn thành: ${row.tickets}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-around pl-3 pt-1.5 text-[10px] font-medium text-slate-500 text-center">
                {BRANCH_ROWS.map((row) => (
                  <span key={row.name} className="whitespace-pre-line flex-1 leading-tight">
                    {row.shortLabel}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: TRẠNG THÁI KHỎE MẠNH HỆ THỐNG & SLA KHẨN CẤP (5 cols) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900">
              Trạng thái khỏe mạnh hệ thống &amp; SLA khẩn cấp (F15)
            </h2>

            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-600">
                Cảnh báo tồn đọng / Quá hạn
              </div>

              <div className="px-3 py-2 rounded-lg bg-red-50/70 border border-red-200 flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-red-700 truncate">
                  <AlertTriangle size={14} className="shrink-0" />
                  #SC-2026-0418{" "}
                  <span className="font-medium text-slate-700">Laptop MacBook</span>
                </span>
                <span className="font-extrabold text-red-600 whitespace-nowrap">
                  Quá hạn 42 phút
                </span>
                <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                  Trạm Hà Đông
                </span>
              </div>

              <div className="px-3 py-2 rounded-lg bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 truncate">
                  <AlertTriangle size={14} className="shrink-0" />
                  #SC-2026-0421{" "}
                  <span className="font-medium text-slate-700">iPhone 15 Pro</span>
                </span>
                <span className="font-extrabold text-amber-700 whitespace-nowrap">
                  Còn 15 phút
                </span>
                <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                  Trạm Cầu Giấy
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-600">
                Tải công việc Kỹ thuật viên (Toàn chuỗi)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                  Đang hoạt động: <strong className="text-slate-900">24 KTV</strong>
                </div>
                <div className="px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                  Tải trung bình: <strong className="text-[#146c60]">68%</strong>
                </div>
                <div className="px-2.5 py-2 rounded-lg bg-orange-50 border border-orange-200 text-[11px]">
                  Quá tải (&gt;85%): <strong className="text-[#c84b11]">2 người</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="text-[11px] text-slate-600 truncate">
              <span className="font-bold text-slate-800 block mb-0.5">
                Trạng thái kho linh kiện (F11)
              </span>
              Sắp hết hàng: <strong className="text-slate-900">4 mã SKU</strong> (Màn hình iP13,
              Pin MacBook M1...)
            </div>
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#146c60] hover:text-[#146c60] text-[11px] font-bold text-slate-700 whitespace-nowrap cursor-pointer transition-colors"
            >
              Yêu cầu nhập kho
            </button>
          </div>
        </div>
      </div>

      {/* ROW 3: 7-DAY TREND CHART + AUDIT LOG */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT: DOANH THU & TIẾN ĐỘ THEO NGÀY (7 cols) */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900">
              Doanh thu &amp; tiến độ theo ngày (7 ngày gần nhất)
            </h2>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#146c60]" /> Doanh thu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5ea39d]" /> Phiếu tiếp nhận
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#94a3b8]" /> Phiếu hoàn thành
              </span>
            </div>
          </div>

          <div className="w-full h-[180px] relative">
            <svg viewBox="0 0 600 160" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaTeal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#146c60" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#146c60" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[25, 60, 95, 130].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="600"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
              ))}
              <path
                d="M0 120 C70 90, 120 75, 180 105 C240 135, 300 55, 380 48 C450 42, 520 88, 600 62 L600 155 L0 155 Z"
                fill="url(#areaTeal)"
              />
              <path
                d="M0 120 C70 90, 120 75, 180 105 C240 135, 300 55, 380 48 C450 42, 520 88, 600 62"
                fill="none"
                stroke="#146c60"
                strokeWidth="2.5"
              />
              <path
                d="M0 132 C80 108, 140 96, 200 118 C270 140, 330 80, 410 76 C480 72, 540 102, 600 84"
                fill="none"
                stroke="#5ea39d"
                strokeWidth="2"
              />
              <path
                d="M0 140 C90 128, 160 122, 230 132 C310 144, 380 112, 460 106 C520 102, 560 118, 600 108"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.8"
              />
            </svg>
            <div className="flex justify-between text-[10.5px] font-medium text-slate-400 pt-1 px-1">
              <span>Thứ 2</span>
              <span>Thứ 3</span>
              <span>Thứ 4</span>
              <span>Thứ 5</span>
              <span>Thứ 6</span>
              <span>Thứ 7</span>
              <span>CN</span>
            </div>
          </div>
        </div>

        {/* RIGHT: HOẠT ĐỘNG KIỂM TOÁN (F20 AUDIT LOG) (5 cols) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900">
              Hoạt động kiểm toán &amp; hành trình gần đây (F20 Audit Log)
            </h2>
            <Activity size={15} className="text-[#146c60] shrink-0" />
          </div>

          <div className="space-y-3">
            {AUDIT_LOGS.map((log) => (
              <div key={`${log.time}-${log.text}`} className="flex items-start gap-2.5 text-xs">
                <span className="text-[11px] font-mono font-bold text-slate-400 w-10 shrink-0 mt-0.5">
                  {log.time}
                </span>
                <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${log.color}`} />
                <p className="text-slate-700 leading-relaxed">{log.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  ShieldAlert,
  Smartphone,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 280, damping: 24 },
  },
};

const TRAFFIC_DATA = [
  { label: "08:00", tiepNhan: 6, hoanTat: 4 },
  { label: "10:00", tiepNhan: 14, hoanTat: 9 },
  { label: "12:00", tiepNhan: 11, hoanTat: 12 },
  { label: "14:00", tiepNhan: 19, hoanTat: 15 },
  { label: "16:00", tiepNhan: 24, hoanTat: 20 },
  { label: "18:00", tiepNhan: 17, hoanTat: 18 },
];

const STATUS_DISTRIBUTION = [
  { name: "Đang sửa chữa", value: 18, color: "#0d9488" },
  { name: "Chờ duyệt báo giá", value: 7, color: "#f59e0b" },
  { name: "Chờ kiểm tra QA", value: 5, color: "#3b82f6" },
  { name: "Hoàn tất hôm nay", value: 26, color: "#10b981" },
];

const ACTIVE_TICKETS = [
  {
    code: "SRV-261211-0024",
    device: "iPhone 14 Pro • Thay màn hình OLED",
    tech: "Trần Quốc Bảo",
    priority: "HIGH",
    progress: 75,
    sla: "Còn 25p",
  },
  {
    code: "SRV-261211-0027",
    device: "MacBook Pro 14 M2 • Thay pin chính hãng",
    tech: "Lê Hoàng Nam",
    priority: "NORMAL",
    progress: 50,
    sla: "Còn 2g 10p",
  },
  {
    code: "SRV-261211-0031",
    device: "Samsung S24 Ultra • Sửa chân sạc",
    tech: "Phạm Minh Đức",
    priority: "URGENT",
    progress: 90,
    sla: "Còn 12p",
  },
];

export default function DashboardPage() {
  const [range, setRange] = useState<"TODAY" | "WEEK" | "MONTH">("TODAY");

  const kpis = [
    {
      title: "Phiếu tiếp nhận hôm nay",
      value: "56",
      trend: "+14.2%",
      sub: "So với trung bình ngày",
      icon: Smartphone,
      accent: "bg-teal-50 text-teal-600 border-teal-200",
    },
    {
      title: "Tỷ lệ đạt chuẩn SLA",
      value: "96.4%",
      trend: "+1.8%",
      sub: "Mục tiêu cam kết ≥ 95%",
      icon: CheckCircle2,
      accent: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    {
      title: "Doanh thu nghiệm thu",
      value: "48,650,000đ",
      trend: "+21.5%",
      sub: "Đã thanh toán 42 phiếu",
      icon: DollarSign,
      accent: "bg-sky-50 text-sky-600 border-sky-200",
    },
    {
      title: "Kỹ thuật viên trực tuyến",
      value: "11 / 12",
      trend: "91.6%",
      sub: "Hiệu suất 4.6 phiếu/KTV",
      icon: Users,
      accent: "bg-amber-50 text-amber-600 border-amber-200",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
            TRUNG TÂM ĐIỀU HÀNH
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Tổng quan vận hành hệ thống
          </h1>
        </div>

        {/* Filter Segmented Control với hiệu ứng trượt layoutId */}
        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 border border-slate-200 self-start">
          {(
            [
              { id: "TODAY", label: "Hôm nay" },
              { id: "WEEK", label: "7 ngày qua" },
              { id: "MONTH", label: "Tháng này" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRange(tab.id)}
              className="relative px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors"
            >
              {range === tab.id && (
                <motion.span
                  layoutId="dashboard-range-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 bg-white rounded-lg shadow-sm"
                />
              )}
              <span
                className={`relative z-10 ${
                  range === tab.id ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              variants={cardVariants}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className={`p-2.5 rounded-xl border ${item.accent}`}>
                  <Icon size={20} />
                </div>
                <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {item.trend}
                  <ArrowUpRight size={13} />
                </span>
              </div>
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500">{item.title}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1 tracking-tight">
                  {item.value}
                </p>
                <p className="text-xs text-slate-400 mt-1">{item.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <motion.section
          variants={cardVariants}
          className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-teal-600" />
              <h2 className="text-base font-bold text-slate-900">
                Lưu lượng tiếp nhận &amp; bàn giao theo khung giờ
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Tiếp nhận
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Hoàn tất
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TRAFFIC_DATA} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="tiepNhan"
                  name="Phiếu tiếp nhận"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  fill="url(#gradTeal)"
                />
                <Area
                  type="monotone"
                  dataKey="hoanTat"
                  name="Phiếu hoàn tất"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fill="url(#gradSky)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Donut Chart */}
        <motion.section
          variants={cardVariants}
          className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">Phân bổ trạng thái phiếu</h2>
            <p className="text-xs text-slate-500 mt-0.5">Tổng 56 phiếu đang vận hành</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={STATUS_DISTRIBUTION}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {STATUS_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {STATUS_DISTRIBUTION.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <strong className="text-slate-900">{item.value} phiếu</strong>
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      {/* LIVE SLA MONITORING TABLE */}
      <motion.section
        variants={cardVariants}
        className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">
              Giám sát phiếu ưu tiên &amp; tiến độ SLA thời gian thực
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <Clock size={14} /> Cập nhật tự động
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-3">Mã phiếu</th>
                <th className="py-3 px-3">Thiết bị &amp; Hạng mục</th>
                <th className="py-3 px-3">Kỹ thuật viên</th>
                <th className="py-3 px-3">Mức độ</th>
                <th className="py-3 px-3">Tiến độ</th>
                <th className="py-3 px-3 text-right">Thời hạn SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ACTIVE_TICKETS.map((row) => (
                <tr key={row.code} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-3 font-bold text-slate-900">{row.code}</td>
                  <td className="py-3.5 px-3 text-slate-600">{row.device}</td>
                  <td className="py-3.5 px-3 font-medium text-slate-800">{row.tech}</td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        row.priority === "URGENT"
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : row.priority === "HIGH"
                            ? "bg-amber-50 text-amber-600 border border-amber-200"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {row.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 w-44">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${row.progress}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="h-full bg-teal-500 rounded-full"
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{row.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold text-teal-600">
                    {row.sla}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>
    </motion.div>
  );
}
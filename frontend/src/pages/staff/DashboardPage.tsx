import { useCallback, useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  RefreshCw,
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
import {
  fetchDashboardOverview,
  type DashboardOverviewData,
  type DashboardRange,
} from "../../api/dashboard";
import { useToast } from "../../context/ToastContext";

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

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(amount) + "đ";
}

export default function DashboardPage() {
  const toast = useToast();

  const [range, setRange] = useState<DashboardRange>("TODAY");
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadDashboard = useCallback(
    async (selectedRange: DashboardRange, isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await fetchDashboardOverview(selectedRange);
        setData(result);
        if (isManualRefresh) {
          toast.success("Đã cập nhật", "Số liệu vận hành mới nhất đã được đồng bộ.");
        }
      } catch (cause) {
        const message =
          cause instanceof Error && cause.message
            ? cause.message
            : "Không thể tải dữ liệu tổng quan từ máy chủ.";
        toast.error("Lỗi đồng bộ dữ liệu", message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void loadDashboard(range);
  }, [range, loadDashboard]);

  const kpis = data
    ? [
        {
          title: "Phiếu tiếp nhận",
          value: String(data.kpis.ticketsReceived),
          trend: data.kpis.ticketsTrend,
          sub: data.kpis.ticketsSubtext,
          icon: Smartphone,
          accent: "bg-teal-50 text-teal-600 border-teal-200",
        },
        {
          title: "Tỷ lệ đạt chuẩn SLA",
          value: `${data.kpis.slaComplianceRate}%`,
          trend: data.kpis.slaTrend,
          sub: data.kpis.slaSubtext,
          icon: CheckCircle2,
          accent: "bg-emerald-50 text-emerald-600 border-emerald-200",
        },
        {
          title: "Doanh thu nghiệm thu",
          value: formatCurrency(data.kpis.acceptedRevenue),
          trend: data.kpis.revenueTrend,
          sub: data.kpis.revenueSubtext,
          icon: DollarSign,
          accent: "bg-sky-50 text-sky-600 border-sky-200",
        },
        {
          title: "Kỹ thuật viên trực tuyến",
          value: `${data.kpis.onlineTechnicians} / ${data.kpis.totalTechnicians}`,
          trend: data.kpis.technicianUtilization,
          sub: data.kpis.technicianSubtext,
          icon: Users,
          accent: "bg-amber-50 text-amber-600 border-amber-200",
        },
      ]
    : [];

  const totalDistributedTickets = data
    ? data.statusDistribution.reduce((sum, item) => sum + item.value, 0)
    : 0;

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

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {/* Segmented Filter */}
          <div className="inline-flex p-1 rounded-xl bg-slate-200/70 border border-slate-200">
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
                disabled={loading || refreshing}
                onClick={() => setRange(tab.id)}
                className="relative px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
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

          {/* Manual Refresh Button */}
          <button
            type="button"
            disabled={loading || refreshing}
            onClick={() => void loadDashboard(range, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin text-teal-600" : ""} />
            Làm mới
          </button>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading && !data ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-16 flex flex-col items-center justify-center text-center shadow-sm">
          <Loader2 size={32} className="animate-spin text-teal-600 mb-3" />
          <p className="text-sm font-semibold text-slate-800">
            Đang đồng bộ số liệu từ máy chủ...
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Vui lòng chờ trong giây lát để tải báo cáo SLA và lưu lượng phiếu.
          </p>
        </div>
      ) : !data ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-14 text-center shadow-sm">
          <p className="text-base font-bold text-slate-900">Chưa có dữ liệu tổng quan</p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Kiểm tra kết nối tới API `/api/v1/dashboard/overview` và thử tải lại.
          </p>
          <button
            type="button"
            onClick={() => void loadDashboard(range)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 transition-colors"
          >
            <RefreshCw size={14} /> Thử tải lại
          </button>
        </div>
      ) : (
        <>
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
                    {item.trend && (
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {item.trend}
                        <ArrowUpRight size={13} />
                      </span>
                    )}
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
                    Lưu lượng tiếp nhận &amp; bàn giao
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

              {data.traffic.length === 0 ? (
                <div className="h-72 flex items-center justify-center text-xs text-slate-400">
                  Chưa có dữ liệu lưu lượng trong khoảng thời gian đã chọn.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={data.traffic}
                      margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                    >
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
              )}
            </motion.section>

            {/* Donut Chart */}
            <motion.section
              variants={cardVariants}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">Phân bổ trạng thái phiếu</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tổng {totalDistributedTickets} phiếu đang vận hành
                </p>
              </div>

              {data.statusDistribution.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                  Chưa có dữ liệu trạng thái phiếu.
                </div>
              ) : (
                <>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.statusDistribution}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={55}
                          outerRadius={80}
                          paddingAngle={4}
                        >
                          {data.statusDistribution.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2">
                    {data.statusDistribution.map((item) => (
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
                </>
              )}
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
                <Clock size={14} /> Đồng bộ từ API
              </span>
            </div>

            {data.activeTickets.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Hiện không có phiếu ưu tiên nào đang xử lý.
              </div>
            ) : (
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
                    {data.activeTickets.map((row) => (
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
                            <span className="text-xs font-semibold text-slate-600">
                              {row.progress}%
                            </span>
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
            )}
          </motion.section>
        </>
      )}
    </motion.div>
  );
}
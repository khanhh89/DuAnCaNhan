import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Calendar, RefreshCw } from "lucide-react";
import { fetchDashboardMetrics, type BackendDashboardMetrics } from "../../api/dashboard";
import { listBranches } from "../../api/directory";
import type { Branch } from "../../api/types";

export default function DashboardPage() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const monthStartStr = `${todayStr.slice(0, 8)}01`;

  const [fromDate, setFromDate] = useState(monthStartStr);
  const [toDate, setToDate] = useState(todayStr);
  const [metrics, setMetrics] = useState<BackendDashboardMetrics | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard(from = fromDate, to = toDate) {
    setLoading(true);
    setError(null);
    try {
      const [m, b] = await Promise.all([fetchDashboardMetrics(from, to), listBranches()]);
      setMetrics(m);
      setBranches(b);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu tổng quan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard(monthStartStr, todayStr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalTickets = metrics?.totalTickets ?? 0;
  const createdInRange = metrics?.createdInRange ?? 0;
  const deliveredInRange = metrics?.deliveredInRange ?? 0;
  const cancelledInRange = metrics?.cancelledInRange ?? 0;
  const slaRate = metrics ? metrics.slaComplianceRate.toFixed(1) : "0.0";
  const avgScore = metrics ? metrics.averageReviewScore.toFixed(1) : "0.0";
  const techKpis = metrics?.technicianKpis ?? [];
  const byStatus = metrics?.byStatus ?? {};

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-extrabold text-slate-900">Tổng quan hệ thống</h1>
          <p className="text-xs text-slate-500">Dữ liệu vận hành thời gian thực từ máy chủ RepairHub</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 h-8 text-xs">
            <Calendar size={13} className="text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="text-xs text-slate-700 focus:outline-none"
            />
            <span className="text-slate-400">→</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="text-xs text-slate-700 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard(fromDate, toDate)}
            disabled={loading}
            className="h-8 px-3 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            Lọc lịch
          </button>
          <button
            type="button"
            onClick={() => void loadDashboard(fromDate, toDate)}
            disabled={loading}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}

      {/* ROW 1: 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng phiếu sửa chữa
          </div>
          <div className="flex items-end justify-between gap-2 my-1.5">
            <div className="text-[22px] font-extrabold text-slate-900 tracking-tight leading-none">
              {loading ? "—" : totalTickets.toLocaleString("vi-VN")}
            </div>
            <Activity size={20} className="text-[#146c60]" />
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold">
            Tiếp nhận trong kỳ: {createdInRange} • Đã giao: {deliveredInRange}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tỷ lệ đạt SLA
          </div>
          <div className="flex items-end justify-between gap-2 my-1.5">
            <div className="text-[22px] font-extrabold text-slate-900 tracking-tight leading-none">
              {loading ? "—" : `${slaRate}%`}
            </div>
          </div>
          <div className="text-[11px] text-slate-600 font-semibold">
            Đã hủy trong kỳ: {cancelledInRange} phiếu
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đánh giá khách hàng
          </div>
          <div className="flex items-end justify-between gap-2 my-1.5">
            <div className="text-[22px] font-extrabold text-slate-900 tracking-tight leading-none">
              {loading ? "—" : `${avgScore} / 5.0`}
            </div>
          </div>
          <div className="text-[11px] text-slate-600 font-semibold">
            Bảo hành: {metrics?.warrantyCount ?? 0} • Rework: {metrics?.reworkCount ?? 0}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Chi nhánh đang hoạt động
          </div>
          <div className="flex items-end justify-between gap-2 my-1.5">
            <div className="text-[22px] font-extrabold text-slate-900 tracking-tight leading-none">
              {loading ? "—" : branches.length}
            </div>
          </div>
          <div className="text-[11px] text-slate-600 font-semibold">
            Kỹ thuật viên: {techKpis.length} nhân sự
          </div>
        </div>
      </div>

      {/* ROW 2: BRANCHES & STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <h2 className="text-sm font-extrabold text-slate-900 mb-3">
            Danh sách chi nhánh ({branches.length})
          </h2>
          {branches.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              {loading ? "Đang tải chi nhánh..." : "Chưa có chi nhánh nào."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2 pr-3">Mã</th>
                    <th className="py-2 pr-3">Tên chi nhánh</th>
                    <th className="py-2 pr-3">Điện thoại</th>
                    <th className="py-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {branches.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-mono font-bold text-slate-700">{b.code}</td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">{b.name}</td>
                      <td className="py-2.5 pr-3 text-slate-600">{b.phone || "—"}</td>
                      <td className="py-2.5">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {b.active === false ? "Ngừng hoạt động" : "Hoạt động tốt"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <h2 className="text-sm font-extrabold text-slate-900 mb-3">
            Phân bổ trạng thái phiếu
          </h2>
          <div className="space-y-2">
            {Object.entries(byStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                <span className="font-semibold text-slate-700">{status}</span>
                <span className="font-extrabold text-slate-900">{count}</span>
              </div>
            ))}
            {Object.keys(byStatus).length === 0 && (
              <p className="text-xs text-slate-500 py-6 text-center">
                {loading ? "Đang tải..." : "Chưa có dữ liệu phiếu."}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ROW 3: TECHNICIAN KPI */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
        <h2 className="text-sm font-extrabold text-slate-900 mb-3">
          Hiệu suất kỹ thuật viên
        </h2>
        {techKpis.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            {loading ? "Đang tải..." : "Chưa có dữ liệu kỹ thuật viên."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Kỹ thuật viên</th>
                  <th className="py-2 pr-3">Đã nhận</th>
                  <th className="py-2 pr-3">Đã hoàn thành</th>
                  <th className="py-2">Tỷ lệ SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {techKpis.map((t) => (
                  <tr key={t.technicianId} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{t.name}</td>
                    <td className="py-2.5 pr-3 text-slate-700">{t.assigned}</td>
                    <td className="py-2.5 pr-3 text-slate-700">{t.delivered}</td>
                    <td className="py-2.5 font-bold text-[#146c60]">{t.slaRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

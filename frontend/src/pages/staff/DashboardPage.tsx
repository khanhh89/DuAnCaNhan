import { FormEvent, useEffect, useState } from "react";
import { Clock3, Plus, ShieldCheck, TicketCheck, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { getDashboardMetrics } from "../../api/dashboard";
import type { DashboardMetrics } from "../../api/types";
import { useAuth } from "../../context/AuthContext";
import SlaPolicyPanel from "./SlaPolicyPanel";

const statusNames: Record<string, string> = {
  RECEIVED: "Tiếp nhận",
  INSPECTING: "Đang kiểm tra",
  QUOTED: "Đã lập báo giá",
  WAITING_CONFIRMATION: "Chờ xác nhận",
  REPAIRING: "Đang sửa chữa",
  QA_CHECKING: "Kiểm tra chất lượng",
  COMPLETED: "Hoàn tất",
  DELIVERED: "Đã bàn giao",
  ON_HOLD: "Tạm dừng",
  CANCELLED: "Đã hủy",
};

function localDate(date: Date): string {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function defaultRange() {
  const today = new Date();
  return {
    from: localDate(new Date(today.getFullYear(), today.getMonth(), 1)),
    to: localDate(today),
  };
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const initialRange = defaultRange();
  const [fromDraft, setFromDraft] = useState(initialRange.from);
  const [toDraft, setToDraft] = useState(initialRange.to);
  const [range, setRange] = useState(initialRange);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadId, setReloadId] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getDashboardMetrics(range)
      .then((result) => {
        if (active) setMetrics(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(messageOf(cause, "Không thể tải dữ liệu tổng quan."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range, reloadId]);

  function applyDateRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRange({ from: fromDraft, to: toDraft });
  }

  if (!user) return null;

  const cards = metrics ? [
    { label: "Tổng số phiếu trong phạm vi", value: metrics.totalTickets, icon: TicketCheck, tint: "blue-bg" },
    { label: "Phiếu tiếp nhận trong kỳ", value: metrics.createdInRange, icon: Plus, tint: "purple-bg" },
    { label: "Phiếu bàn giao trong kỳ", value: metrics.deliveredInRange, icon: ShieldCheck, tint: "green-bg" },
    { label: "Hoàn thành đúng SLA", value: `${metrics.slaComplianceRate.toFixed(1)}%`, icon: Clock3, tint: "green-bg" },
    { label: "Hồ sơ bảo hành", value: metrics.warrantyCount, icon: ShieldCheck, tint: "purple-bg" },
    { label: "Lần sửa lại", value: metrics.reworkCount, icon: TriangleAlert, tint: "amber-bg" },
  ] : [];
  const canReceive = user.role === "ADMIN" || user.role === "MANAGER" || user.role === "RECEPTIONIST";
  const showSlaAdmin = user.role === "ADMIN" || user.role === "MANAGER";

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">TỔNG QUAN VẬN HÀNH</span>
        <h1>Xin chào, {user.fullName}</h1>
        <p>Số liệu được giới hạn theo quyền và phạm vi chi nhánh của tài khoản.</p>
      </div>
      {canReceive && <Link className="button button-primary" to="/staff/tiep-nhan"><Plus size={16} /> Tiếp nhận thiết bị</Link>}
    </div>

    <form className="dashboard-filters" onSubmit={applyDateRange}>
      <label>Từ ngày<input type="date" value={fromDraft} onChange={(event) => setFromDraft(event.target.value)} required /></label>
      <label>Đến ngày<input type="date" value={toDraft} onChange={(event) => setToDraft(event.target.value)} min={fromDraft} required /></label>
      <button className="button button-outline" type="submit">Áp dụng</button>
    </form>

    {error && <div className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button></div>}
    {loading && <div className="inline-notice" role="status">Đang tải số liệu...</div>}
    {!loading && !error && metrics && <>
      <div className="metric-grid">
        {cards.map(({ label, value, icon: Icon, tint }) => <article className="metric-card" key={label}>
          <div className="metric-card-top"><span className={`feature-icon ${tint}`}><Icon size={19} /></span></div>
          <strong>{value}</strong><span>{label}</span>
        </article>)}
      </div>
      <div className="dashboard-grid">
        <section className="panel dashboard-status-panel">
          <div className="panel-heading"><div><h2>Phiếu theo trạng thái</h2><p>Tổng số trong phạm vi được phép xem.</p></div><Link className="text-button" to="/staff/workflow">Mở workflow →</Link></div>
          {Object.entries(metrics.byStatus).map(([status, count]) => <div className="ticket-detail-row" key={status}>
            <span>{statusNames[status] ?? status}</span><b>{count}</b>
          </div>)}
          <p className="muted">Điểm đánh giá trung bình: {metrics.averageReviewScore.toFixed(2)} / 5</p>
        </section>
        <section className="panel dashboard-kpi-panel">
          <div className="panel-heading"><div><h2>Hiệu suất kỹ thuật viên</h2><p>Chỉ hiển thị nhân sự trong phạm vi quyền.</p></div></div>
          {metrics.technicianKpis.length === 0 && <div className="inline-notice" role="status">Chưa có dữ liệu hiệu suất.</div>}
          {metrics.technicianKpis.map((kpi) => <div className="ticket-detail-row" key={String(kpi.technicianId)}>
            <b>{String(kpi.name ?? "Kỹ thuật viên")}</b>
            <span>{String(kpi.delivered ?? 0)} / {String(kpi.assigned ?? 0)} phiếu · SLA {Number(kpi.slaRate ?? 0).toFixed(1)}%</span>
          </div>)}
        </section>
      </div>
      <p className="muted dashboard-range">Thời gian báo cáo: {range.from} – {range.to}. Tỷ lệ SLA tính trên các phiếu đã bàn giao trong khoảng thời gian này.</p>
    </>}
    {showSlaAdmin && <SlaPolicyPanel />}
  </>;
}

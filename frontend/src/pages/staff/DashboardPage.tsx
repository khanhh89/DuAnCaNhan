import { CalendarDays, Clock3, PackageCheck, Plus, TicketCheck, TriangleAlert } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import SlaCountdown from "../../components/SlaCountdown";

const sampleData = [{ day: "T2", tickets: 28 }, { day: "T3", tickets: 35 }, { day: "T4", tickets: 31 }, { day: "T5", tickets: 43 }, { day: "T6", tickets: 38 }, { day: "T7", tickets: 51 }, { day: "CN", tickets: 46 }];
const today = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date()).toUpperCase();
type Metrics = { activeTickets: number; slaOnTimeRate: number; branchRevenue: number; reworkRate: number };

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics>({ activeTickets: 128, slaOnTimeRate: 94.6, branchRevenue: 42600000, reworkRate: 3.8 });
  useEffect(() => { api.get<{ data: Metrics }>("/monitoring/dashboard").then(({ data }) => setMetrics(data.data)).catch(() => undefined); }, []);
  const cards = [
    { label: "Phiếu đang xử lý", value: metrics.activeTickets, delta: "+12.8%", icon: TicketCheck, tint: "blue-bg" },
    { label: "Hoàn thành đúng SLA", value: `${metrics.slaOnTimeRate}%`, delta: "+3.2%", icon: Clock3, tint: "green-bg" },
    { label: "Doanh thu chi nhánh", value: `${(metrics.branchRevenue / 1000000).toFixed(1)} tr`, delta: "+8.4%", icon: PackageCheck, tint: "purple-bg" },
    { label: "Tỷ lệ quay lại sửa", value: `${metrics.reworkRate}%`, delta: "-0.6%", icon: TriangleAlert, tint: "amber-bg" },
  ];
  return <><div className="page-heading"><div><span className="eyebrow">{today}</span><h1>Tổng quan vận hành</h1><p>Theo dõi tình hình hoạt động của trung tâm trong hôm nay.</p></div><Link className="button button-primary" to="/staff/tiep-nhan"><Plus size={16} /> Tiếp nhận thiết bị</Link></div>
    <div className="metric-grid">{cards.map(({ label, value, delta, icon: Icon, tint }) => <article className="metric-card" key={label}><div className="metric-card-top"><span className={`feature-icon ${tint}`}><Icon size={19} /></span><span className="metric-delta">{delta}</span></div><strong>{value}</strong><span>{label}</span></article>)}</div>
    <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Lưu lượng phiếu</h2><p>Phiếu tiếp nhận trong tuần</p></div><span className="period-chip"><CalendarDays size={14} /> 7 ngày qua</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={sampleData}><CartesianGrid stroke="#eef2f7" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="tickets" fill="#3267e8" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="panel priority-panel"><div className="panel-heading"><div><h2>Cần chú ý</h2><p>Phiếu cần xử lý sớm</p></div><Link className="text-button" to="/staff/workflow">Xem tất cả →</Link></div><div className="priority-ticket"><span className="priority-dot red" /><div><b>SRV-261211-0024</b><small>iPhone 14 Pro · Đang sửa</small></div><SlaCountdown minutes={22} /></div><div className="priority-ticket"><span className="priority-dot amber" /><div><b>SRV-261210-0081</b><small>MacBook Air M2 · Chờ xác nhận</small></div><SlaCountdown minutes={-45} /></div><div className="priority-ticket"><span className="priority-dot blue" /><div><b>SRV-261210-0066</b><small>Samsung S23 · Chưa phân công</small></div><span className="muted small">4 giờ</span></div></section></div>
  </>;
}

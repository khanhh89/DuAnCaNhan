import { ArrowLeftRight, Boxes, Plus, Truck } from "lucide-react";

const transfers = [
  { code: "STO-261211-0012", route: "Hà Đông → Cầu Giấy", parts: "Màn hình iPhone 13 OLED · 2", status: "Đang vận chuyển", date: "11/12/2026" },
  { code: "STO-261210-0011", route: "Cầu Giấy → Hà Đông", parts: "Pin MacBook Air M1 · 3", status: "Đã nhận", date: "10/12/2026" },
  { code: "STO-261209-0010", route: "Hà Đông → Cầu Giấy", parts: "Cụm camera Samsung S22 · 1", status: "Chờ duyệt", date: "09/12/2026" },
];

export default function InventoryTransferPage() {
  return <><div className="page-heading"><div><span className="eyebrow">KHO VẬN / ĐA CHI NHÁNH</span><h1>Kho & điều chuyển</h1><p>Kiểm soát tồn kho theo SKU, serial và luân chuyển liên trạm.</p></div><button className="button button-primary"><Plus size={16} /> Tạo lệnh điều chuyển</button></div>
    <div className="metric-grid transfer-stats"><article className="metric-card"><div className="metric-card-top"><span className="feature-icon blue-bg"><Boxes size={18} /></span></div><strong>248</strong><span>Mã linh kiện</span></article><article className="metric-card"><div className="metric-card-top"><span className="feature-icon green-bg"><Truck size={18} /></span></div><strong>12</strong><span>Đang điều chuyển</span></article><article className="metric-card"><div className="metric-card-top"><span className="feature-icon amber-bg"><ArrowLeftRight size={18} /></span></div><strong>7</strong><span>Cảnh báo tồn thấp</span></article></div>
    <section className="panel transfer-panel"><div className="panel-heading"><div><h2>Lệnh điều chuyển gần đây</h2><p>Hoạt động giữa các chi nhánh RepairHub</p></div><button className="text-button">Xem tất cả →</button></div><div className="table-scroll"><table><thead><tr><th>Mã lệnh</th><th>Luân chuyển</th><th>Linh kiện</th><th>Trạng thái</th><th>Ngày tạo</th></tr></thead><tbody>{transfers.map((transfer) => <tr key={transfer.code}><td><b>{transfer.code}</b></td><td>{transfer.route}</td><td>{transfer.parts}</td><td><span className="status-badge status-repairing">{transfer.status}</span></td><td>{transfer.date}</td></tr>)}</tbody></table></div></section>
  </>;
}

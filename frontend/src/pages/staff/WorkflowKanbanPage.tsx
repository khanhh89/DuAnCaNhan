import { MoreHorizontal, Plus, Search } from "lucide-react";
import StatusBadge from "../../components/StatusBadge";
import SlaCountdown from "../../components/SlaCountdown";

const columns: { title: string; count: number; tickets: [string, string, string, string, number][] }[] = [
  { title: "Tiếp nhận", count: 8, tickets: [["SRV-261211-0028", "iPhone 13 · Không nhận sạc", "Nguyễn Minh Anh", "RECEIVED", 165], ["SRV-261211-0025", "Dell XPS 13 · Màn hình nhấp nháy", "Trần Quỳnh Mai", "RECEIVED", 260]] },
  { title: "Đang kiểm tra", count: 12, tickets: [["SRV-261211-0024", "iPhone 14 Pro · Lỗi Face ID", "Lê Hoàng Nam", "INSPECTING", 22], ["SRV-261211-0019", "MacBook Air M2 · Không lên nguồn", "Phạm Đức Long", "INSPECTING", 110]] },
  { title: "Chờ xác nhận", count: 6, tickets: [["SRV-261210-0081", "Samsung S23 · Thay màn hình", "Đỗ Thu Hà", "WAITING_CONFIRMATION", -45]] },
  { title: "Đang sửa", count: 15, tickets: [["SRV-261210-0074", "iPad Air 5 · Thay pin", "Nguyễn Minh Anh", "REPAIRING", 320], ["SRV-261210-0066", "Samsung S23 · Lỗi camera", "Vũ Quốc Bảo", "REPAIRING", 75]] },
];

export default function WorkflowKanbanPage() {
  return <><div className="page-heading"><div><span className="eyebrow">NGHIỆP VỤ / WORKFLOW</span><h1>Phiếu sửa chữa</h1><p>Quản lý trạng thái và điều phối công việc giữa các kỹ thuật viên.</p></div><button className="button button-primary"><Plus size={16} /> Tạo phiếu mới</button></div>
    <div className="board-toolbar"><div className="search-field"><Search size={16} /><input placeholder="Tìm mã phiếu, thiết bị, khách hàng..." /></div><select aria-label="Lọc chi nhánh"><option>Tất cả trạng thái</option><option>Đang xử lý</option><option>Quá hạn SLA</option></select><select aria-label="Lọc kỹ thuật viên"><option>Tất cả kỹ thuật viên</option><option>Nguyễn Minh Anh</option></select></div>
    <div className="kanban-board">{columns.map((column) => <section className="kanban-column" key={column.title}><div className="kanban-column-title"><span>{column.title}</span><span className="column-count">{column.count}</span><button aria-label={`Tùy chọn ${column.title}`}><MoreHorizontal size={17} /></button></div>
      {column.tickets.map(([code, details, owner, status, minutes]) => <article className="kanban-card" key={code}><div className="kanban-card-top"><b>{code}</b><button aria-label="Tùy chọn phiếu"><MoreHorizontal size={16} /></button></div><strong>{details}</strong><div className="kanban-card-meta"><StatusBadge status={status} /><SlaCountdown minutes={minutes} /></div><div className="ticket-owner"><span className="avatar mini">{owner.slice(0, 1)}</span>{owner}<span className="card-date">11/12</span></div></article>)}
    </section>)}</div></>;
}

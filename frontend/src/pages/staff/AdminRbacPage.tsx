import { useState } from "react";
import { Search, ShieldCheck, UserPlus } from "lucide-react";

const people = [
  ["Nguyễn Minh Anh", "minhanh@repairhub.vn", "Kỹ thuật viên", "Hà Đông", "Đang hoạt động"],
  ["Trần Quỳnh Mai", "quynhmai@repairhub.vn", "Lễ tân", "Cầu Giấy", "Đang hoạt động"],
  ["Lê Hoàng Nam", "hoangnam@repairhub.vn", "Quản lý", "Hà Đông", "Đang hoạt động"],
  ["Đỗ Thu Hà", "thuha@repairhub.vn", "CSKH", "Cầu Giấy", "Đang hoạt động"],
];

export default function AdminRbacPage() {
  const [role, setRole] = useState("Tất cả vai trò");
  return <><div className="page-heading"><div><span className="eyebrow">QUẢN TRỊ HỆ THỐNG / F01 · F02</span><h1>Người dùng & phân quyền</h1><p>Quản lý tài khoản, vai trò và phạm vi truy cập theo chi nhánh.</p></div><button className="button button-primary"><UserPlus size={16} /> Thêm nhân viên</button></div>
    <div className="rbac-banner"><ShieldCheck size={20} /><div><b>Kiểm soát truy cập RBAC</b><span>Quyền hạn được gán theo vai trò và giới hạn theo chi nhánh làm việc.</span></div><button className="button button-outline">Ma trận quyền</button></div>
    <section className="panel people-panel"><div className="board-toolbar"><div className="search-field"><Search size={16} /><input placeholder="Tìm tên hoặc email nhân viên..." /></div><select value={role} onChange={(event) => setRole(event.target.value)} aria-label="Lọc vai trò"><option>Tất cả vai trò</option><option>Quản lý</option><option>Lễ tân</option><option>Kỹ thuật viên</option><option>CSKH</option><option>Quản trị viên</option></select></div>
      <div className="table-scroll"><table><thead><tr><th>Nhân viên</th><th>Vai trò</th><th>Chi nhánh</th><th>Trạng thái</th><th /></tr></thead><tbody>{people.filter((person) => role === "Tất cả vai trò" || person[2] === role).map((person) => <tr key={person[1]}><td><div className="person-cell"><span className="avatar mini">{person[0].slice(0, 1)}</span><div><b>{person[0]}</b><small>{person[1]}</small></div></div></td><td>{person[2]}</td><td>{person[3]}</td><td><span className="active-status"><i />{person[4]}</span></td><td><button className="text-button">Quản lý</button></td></tr>)}</tbody></table></div>
    </section></>;
}

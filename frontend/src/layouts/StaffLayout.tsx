import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  Bell, Boxes, ChevronDown, ClipboardList, LayoutDashboard, LogOut, Menu, Search, Settings2, ShieldCheck, Wrench, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/staff", label: "Tổng quan", icon: LayoutDashboard, end: true, group: "VẬN HÀNH" },
  { to: "/staff/tiep-nhan", label: "Tiếp nhận thiết bị", icon: ClipboardList },
  { to: "/staff/workflow", label: "Phiếu sửa chữa", icon: Wrench },
  { to: "/staff/kho-dieu-chuyen", label: "Kho & điều chuyển", icon: Boxes, group: "HẬU MÃI" },
  { to: "/staff/hanh-trinh-bao-hanh", label: "Bảo hành & hành trình", icon: Search },
  { to: "/staff/phan-quyen", label: "Người dùng & RBAC", icon: ShieldCheck, group: "QUẢN TRỊ" },
];

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const [branch, setBranch] = useState("Hà Đông");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);

  return (
    <div className="staff-shell">
      <aside className={`sidebar${navigationOpen ? " sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <Link className="brand sidebar-brand" to="/staff" onClick={() => setNavigationOpen(false)}><span className="brand-mark"><Wrench size={19} /></span> RepairHub</Link>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={navigationOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={navigationOpen}
            onClick={() => setNavigationOpen(!navigationOpen)}
          >
            {navigationOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div className="workspace-label">KHÔNG GIAN LÀM VIỆC</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end, group }) => (
            <div className="side-nav-item" key={to}>
              {group && <span className="nav-section-label">{group}</span>}
              <NavLink
                to={to}
                end={end}
                onClick={() => setNavigationOpen(false)}
                className={({ isActive }) => `side-link${isActive ? " active" : ""}`}
              >
                <Icon size={18} /><span>{label}</span>
              </NavLink>
            </div>
          ))}
          <Link className="side-link customer-portal-link" to="/tra-cuu" onClick={() => setNavigationOpen(false)}>
            <Search size={18} /><span>Cổng khách hàng</span>
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><strong>Cần hỗ trợ?</strong><span>Trung tâm hỗ trợ RepairHub</span></div>
          <button className="side-link logout-button" onClick={() => void logout()}><LogOut size={18} /> Đăng xuất</button>
        </div>
      </aside>
      <div className="staff-main">
        <header className="topbar">
          <div className="branch-select">
            <span className="branch-dot" />
            <select aria-label="Chọn chi nhánh" value={branch} onChange={(event) => setBranch(event.target.value)}>
              <option>Hà Đông</option><option>Cầu Giấy</option>
            </select>
            <ChevronDown size={15} />
          </div>
          <div className="topbar-actions">
            <button className="icon-button notification-button" aria-label="Thông báo" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}>
              <Bell size={19} /><span className="notification-count">3</span>
            </button>
            <div className="user-chip">
              <div className="avatar">{user?.fullName?.slice(0, 1) ?? "R"}</div>
              <div className="user-details"><span>{user?.fullName ?? "Nhân viên"}</span><small>{user?.role ?? "Nhân viên"}</small></div>
              <Settings2 size={16} />
            </div>
          </div>
        </header>
        {notificationsOpen && (
          <aside className="notification-drawer">
            <div className="drawer-title"><strong>Thông báo</strong><button className="text-button" onClick={() => setNotificationsOpen(false)}>Đóng</button></div>
            <div className="notification-item"><span className="notification-indicator" /><div><strong>Phiếu sắp đến hạn SLA</strong><p>SRV-261211-0024 · còn 22 phút</p></div></div>
            <div className="notification-item"><span className="notification-indicator blue" /><div><strong>Phiếu mới được phân công</strong><p>Thiết bị Samsung Galaxy S23</p></div></div>
            <div className="notification-item"><span className="notification-indicator amber" /><div><strong>Yêu cầu duyệt báo giá</strong><p>SRV-261211-0018 · 1.250.000 ₫</p></div></div>
          </aside>
        )}
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}

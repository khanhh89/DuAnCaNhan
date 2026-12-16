import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell, Boxes, ClipboardList, LayoutDashboard, LogOut, Menu, Search, Settings2, ShieldCheck, UserRound, Wrench, X,
} from "lucide-react";
import { listBranches } from "../api/directory";
import { listNotifications, markAllNotificationsRead, markNotificationRead, type NotificationList } from "../api/monitoring";
import type { Branch, Notification } from "../api/types";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/staff", label: "Tổng quan", icon: LayoutDashboard, end: true, group: "VẬN HÀNH" },
  { to: "/staff/tiep-nhan", label: "Tiếp nhận thiết bị", icon: ClipboardList },
  { to: "/staff/khach-hang", label: "Khách hàng & thiết bị", icon: UserRound },
  { to: "/staff/workflow", label: "Phiếu sửa chữa", icon: Wrench },
  { to: "/staff/kho-dieu-chuyen", label: "Kho & điều chuyển", icon: Boxes, group: "HẬU MÃI" },
  { to: "/staff/hanh-trinh-bao-hanh", label: "Bảo hành & hành trình", icon: Search },
  { to: "/staff/phan-quyen", label: "Người dùng & RBAC", icon: ShieldCheck, group: "QUẢN TRỊ" },
];

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchError, setBranchError] = useState("");
  const [branchReload, setBranchReload] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationList>({ unreadCount: 0, items: [] });
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState("");
  const [notificationReload, setNotificationReload] = useState(0);
  const [notificationMutationError, setNotificationMutationError] = useState("");

  useEffect(() => {
    let active = true;
    setBranchError("");
    listBranches()
      .then((result) => {
        if (active) setBranches(result);
      })
      .catch((cause: unknown) => {
        if (active) setBranchError(cause instanceof Error ? cause.message : "Không thể tải chi nhánh.");
      });
    return () => {
      active = false;
    };
  }, [branchReload]);

  useEffect(() => {
    let active = true;
    setNotificationsLoading(true);
    setNotificationsError("");
    listNotifications()
      .then((result) => {
        if (active) setNotifications(result);
      })
      .catch((cause: unknown) => {
        if (active) setNotificationsError(cause instanceof Error ? cause.message : "Không thể tải thông báo.");
      })
      .finally(() => {
        if (active) setNotificationsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notificationReload]);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      sessionStorage.setItem("repairhub.logoutMessage", "Đã xóa phiên đăng nhập trên thiết bị; máy chủ chưa xác nhận thu hồi token.");
      navigate("/login", { replace: true });
    }
  }

  async function handleMarkRead(notification: Notification) {
    setNotificationMutationError("");
    try {
      await markNotificationRead(notification.id);
      setNotifications((current) => ({
        unreadCount: notification.read ? current.unreadCount : Math.max(0, current.unreadCount - 1),
        items: current.items.map((item) => item.id === notification.id ? { ...item, read: true } : item),
      }));
    } catch (cause) {
      setNotificationMutationError(cause instanceof Error ? cause.message : "Không thể cập nhật thông báo.");
    }
  }

  async function handleMarkAllRead() {
    setNotificationMutationError("");
    try {
      await markAllNotificationsRead();
      setNotifications((current) => ({
        unreadCount: 0,
        items: current.items.map((item) => ({ ...item, read: true })),
      }));
    } catch (cause) {
      setNotificationMutationError(cause instanceof Error ? cause.message : "Không thể cập nhật thông báo.");
    }
  }

  const branchName = branches.find((branch) => branch.id === user?.branchId)?.name
    ?? (user?.branchId ? "Không xác định chi nhánh" : "Chưa gán chi nhánh");
  const visibleLinks = links.filter(({ to }) =>
    to !== "/staff/phan-quyen" || user?.role === "ADMIN" || user?.role === "MANAGER");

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
          {visibleLinks.map(({ to, label, icon: Icon, end, group }) => (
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
          <button className="side-link logout-button" type="button" onClick={() => void handleLogout()}><LogOut size={18} /> Đăng xuất</button>
        </div>
      </aside>
      <div className="staff-main">
        <header className="topbar">
          <div className="branch-select">
            <span className="branch-dot" />
            <span aria-label="Chi nhánh hiện tại">{branchName}</span>
            {branchError && <span className="topbar-error" role="alert">{branchError}</span>}
            {branchError && <button className="text-button" type="button" aria-label="Tải lại chi nhánh" onClick={() => setBranchReload((current) => current + 1)}>Tải lại</button>}
          </div>
          <div className="topbar-actions">
            <button className="icon-button notification-button" aria-label="Thông báo" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}>
              <Bell size={19} />{notifications.unreadCount > 0 && <span className="notification-count">{notifications.unreadCount}</span>}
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
            <div className="drawer-title">
              <strong>Thông báo</strong>
              {notifications.unreadCount > 0 && <button className="text-button" type="button" onClick={() => void handleMarkAllRead()}>Đánh dấu tất cả đã đọc</button>}
              <button className="text-button" type="button" onClick={() => setNotificationsOpen(false)}>Đóng</button>
            </div>
            {notificationMutationError && <div className="form-error" role="alert">{notificationMutationError}</div>}
            {notificationsError && <div className="form-error" role="alert">{notificationsError} <button className="text-button" type="button" onClick={() => setNotificationReload((current) => current + 1)}>Thử lại thông báo</button></div>}
            {notificationsLoading && <div className="inline-notice" role="status">Đang tải thông báo...</div>}
            {!notificationsLoading && !notificationsError && notifications.items.length === 0 && <div className="inline-notice" role="status">Không có thông báo.</div>}
            {!notificationsError && notifications.items.map((notification) => (
              <div className={`notification-item${notification.read ? " notification-read" : ""}`} key={notification.id}>
                <span className={`notification-indicator${notification.read ? " blue" : ""}`} />
                <div><strong>{notification.title}</strong><p>{notification.content ?? ""}</p></div>
                {!notification.read && <button className="text-button" type="button" aria-label={`Đánh dấu đã đọc: ${notification.title}`} onClick={() => void handleMarkRead(notification)}>Đã đọc</button>}
              </div>
            ))}
          </aside>
        )}
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}

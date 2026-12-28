import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  Building2,
  Calendar,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
} from "../api/notifications";
import { listBranches } from "../api/directory";
import type { Branch } from "../api/types";

interface NavItemConfig {
  label: string;
  to: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
  badge?: string;
  comingSoon?: boolean;
}

const BREADCRUMB_MAP: Record<string, string> = {
  "/staff": "Tổng quan điều hành toàn chuỗi",
  "/staff/chi-nhanh": "Quản lý Chi nhánh & Trạm",
  "/staff/tiep-nhan": "Tiếp nhận thiết bị & Biên nhận",
  "/staff/khach-hang": "Danh bạ Khách hàng & CRM",
  "/staff/workflow": "Tiếp nhận & Sửa chữa (Kanban)",
  "/staff/kho-dieu-chuyen": "Kho & Linh kiện Liên trạm",
  "/staff/hanh-trinh-bao-hanh": "Bảo hành & Device Journey",
  "/staff/tai-chinh": "Tài chính & VietQR Đối soát",
  "/staff/cai-dat": "Cài đặt Hệ thống",
  "/staff/phan-quyen": "Nhân sự & Phân quyền RBAC",
};

export default function StaffLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth() as Record<string, unknown>;

  const userObj = (auth?.user as Record<string, unknown> | null | undefined) ?? null;
  const userName = String(
    userObj?.fullName || userObj?.name || userObj?.username || "Đào Xuân Khánh",
  );
  const userRole = String(userObj?.role || "TECHNICIAN") as "ADMIN" | "MANAGER" | "RECEPTIONIST" | "TECHNICIAN";

  const [selectedBranch, setSelectedBranch] = useState(
    () => localStorage.getItem("repairhub.selectedBranchId") || "ALL",
  );
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  async function refreshNotifications() {
    try {
      const res = await listNotifications();
      setNotifications(res.items ?? []);
      setUnreadCount(res.unreadCount ?? 0);
    } catch {
      // Bỏ qua lỗi nền khi tải thông báo
    }
  }

  useEffect(() => {
    void refreshNotifications();
  }, [location.pathname]);

  useEffect(() => {
    listBranches()
      .then(setBranches)
      .catch(() => {});
  }, []);

  const navItems = useMemo<NavItemConfig[]>(
    () =>
      [
        { label: "Tổng quan", to: "/staff", end: true, icon: LayoutDashboard, roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"] },
        {
          label: "Quản lý Chi nhánh & Trạm",
          to: "/staff/chi-nhanh",
          icon: Building2,
          roles: ["ADMIN", "MANAGER"],
        },
        { label: "Nhân sự & Phân quyền RBAC", to: "/staff/phan-quyen", icon: UserCheck, roles: ["ADMIN", "MANAGER"] },
        { label: "Tiếp nhận thiết bị", to: "/staff/tiep-nhan", icon: ClipboardList, roles: ["ADMIN", "MANAGER", "RECEPTIONIST"] },
        { label: "Khách hàng & CRM", to: "/staff/khach-hang", icon: Users, roles: ["ADMIN", "MANAGER", "RECEPTIONIST"] },
        { label: "Xử lý sửa chữa (Kanban)", to: "/staff/workflow", icon: Wrench, roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"] },
        { label: "Kho & Linh kiện Liên trạm", to: "/staff/kho-dieu-chuyen", icon: Package, roles: ["ADMIN", "MANAGER", "TECHNICIAN"] },
        {
          label: "Bảo hành & Device Journey",
          to: "/staff/hanh-trinh-bao-hanh",
          icon: ShieldCheck,
          roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"],
        },
        {
          label: "Tài chính & VietQR Đối soát",
          to: "/staff/tai-chinh",
          icon: CreditCard,
          roles: ["ADMIN", "MANAGER"],
        },
        {
          label: "Cài đặt Hệ thống",
          to: "/staff/cai-dat",
          icon: Settings,
          roles: ["ADMIN", "MANAGER"],
        },
      ].filter((item) => item.roles.includes(userRole)),
    [userRole],
  );

  const currentBreadcrumb = useMemo(() => {
    const cleanPath = location.pathname.replace(/\/+$/, "") || "/staff";
    if (BREADCRUMB_MAP[cleanPath]) return BREADCRUMB_MAP[cleanPath];
    const matchedKey = Object.keys(BREADCRUMB_MAP).find(
      (key) => key !== "/staff" && cleanPath.startsWith(key),
    );
    return matchedKey ? BREADCRUMB_MAP[matchedKey] : "Không gian vận hành nội bộ";
  }, [location.pathname]);

  function handleLogout() {
    const logoutFn = auth?.logout as (() => Promise<void> | void) | undefined;
    if (typeof logoutFn === "function") {
      logoutFn();
    } else {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("token");
      localStorage.removeItem("currentUser");
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("currentUser");
      if (typeof auth?.setUser === "function") {
        (auth.setUser as (u: null) => void)(null);
      }
    }
    navigate("/login", { replace: true });
  }

  function handleGlobalSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/staff/workflow?q=${encodeURIComponent(q)}`);
  }

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "RH";

  const sidebarContent = (
    <aside
      className={`${
        sidebarCollapsed ? "w-[72px]" : "w-[248px]"
      } shrink-0 bg-[#112122] text-slate-300 flex flex-col justify-between h-full overflow-y-auto border-r border-white/5 select-none transition-all duration-200`}
    >
      <div>
        {/* Brand Header */}
        <div
          className={`h-[64px] flex items-center border-b border-white/10 ${
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#146c60] text-white flex items-center justify-center shadow-xs shrink-0">
                <Wrench size={17} />
              </div>
              <span className="text-[16px] font-extrabold tracking-tight text-white truncate">
                RepairHub
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            title={sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Đóng menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Enterprise & Multi-Branch Selector */}
        {!sidebarCollapsed && (
          <div className="p-4 border-b border-white/10 space-y-3">
            <div>
              <div className="text-[11px] font-extrabold tracking-wider text-slate-100 uppercase">
                REPAIRHUB ENTERPRISE
              </div>
              <div className="text-[11px] text-slate-400">Hệ thống Quản trị Chuỗi</div>
            </div>

            <div className="relative">
              <Globe size={14} className="text-teal-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedBranch}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedBranch(val);
                  localStorage.setItem("repairhub.selectedBranchId", val);
                  window.dispatchEvent(new CustomEvent("repairhub:branch-changed", { detail: val }));
                }}
                className="w-full h-9 pl-8 pr-7 rounded-lg bg-[#192f31] border border-white/10 text-xs font-bold text-white appearance-none cursor-pointer focus:outline-none focus:border-teal-500/60"
              >
                <option value="ALL">Tất cả chi nhánh</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className={`${sidebarCollapsed ? "p-2" : "p-3"} space-y-1`} aria-label="Điều hướng nội bộ">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                title={item.label}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => {
                  const highlight = isActive && !item.comingSoon;
                  return `w-full py-2.5 rounded-lg flex items-center text-xs font-semibold transition-colors ${
                    sidebarCollapsed ? "justify-center px-0" : "justify-between gap-2 px-3"
                  } ${
                    highlight
                      ? "bg-[#1a3b39] text-white border-l-[3px] border-teal-400"
                      : "text-slate-400 hover:text-slate-100 hover:bg-white/5 border-l-[3px] border-transparent"
                  }`;
                }}
              >
                {({ isActive }) => {
                  const highlight = isActive && !item.comingSoon;
                  return (
                    <>
                      <span className={`flex items-center ${sidebarCollapsed ? "justify-center" : "gap-2.5 truncate"}`}>
                        <Icon
                          size={sidebarCollapsed ? 18 : 15}
                          className={highlight ? "text-teal-300 shrink-0" : "shrink-0"}
                        />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!sidebarCollapsed && item.badge && (
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-bold text-teal-200 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Sign Out */}
      <div className="p-3 border-t border-white/10">
        <div className={`flex items-center ${sidebarCollapsed ? "flex-col gap-2" : "justify-between gap-2 px-1"}`}>
          <div className={`flex items-center ${sidebarCollapsed ? "justify-center" : "gap-2.5 min-w-0"}`}>
            <div
              title={`${userName} (${userRole})`}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-emerald-700 text-white font-extrabold text-xs flex items-center justify-center shrink-0"
            >
              {initials}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{userName}</div>
                <div className="text-[10.5px] text-slate-400 truncate">{userRole}</div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất"
            aria-label="Đăng xuất"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden w-full bg-[#f4f7f8] text-slate-900 flex font-sans">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0 h-full">{sidebarContent}</div>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-full lg:overflow-hidden">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-[64px] bg-white border-b border-slate-200 px-4 sm:px-5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu size={17} />
            </button>

            <div className="text-[13px] sm:text-[13.5px] truncate">
              <span className="text-slate-500 font-medium hidden sm:inline">
                Quản trị hệ thống
              </span>
              <span className="mx-2 text-slate-300 hidden sm:inline">›</span>
              <span className="font-extrabold text-slate-900">{currentBreadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <form onSubmit={handleGlobalSearch} className="relative hidden md:block w-56 xl:w-72">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm mã phiếu, Serial, SĐT, KTV..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#146c60] outline-none transition-colors"
              />
            </form>

            <div className="hidden xl:inline-flex h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 items-center gap-1.5 whitespace-nowrap">
              <Calendar size={14} className="text-slate-500" />
              <span>Tháng này: 01/12 - 17/12/2026</span>
            </div>

            <button
              type="button"
              onClick={() => navigate("/staff/tiep-nhan")}
              className="h-9 px-3 sm:px-3.5 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs transition-colors"
            >
              <Plus size={15} />
              <span>Tạo phiếu mới</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) void refreshNotifications();
                }}
                className="relative w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="Thông báo"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#c84b11] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">
                      Thông báo ({unreadCount} chưa đọc)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          void markAllNotificationsRead().then(refreshNotifications);
                        }}
                        className="text-[11px] font-bold text-[#146c60] hover:underline cursor-pointer"
                      >
                        Đọc tất cả
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">Không có thông báo mới.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.read) {
                              void markNotificationRead(n.id).then(refreshNotifications);
                            }
                            setNotifOpen(false);
                            navigate(n.targetUrl && n.targetUrl.startsWith("/staff") ? n.targetUrl : "/staff/workflow");
                          }}
                          className={`w-full px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer ${
                            !n.read ? "bg-teal-50/40" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">{n.title}</span>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-[#c84b11] shrink-0" />}
                          </div>
                          {n.content && (
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{n.content}</p>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Child Routes */}
        <main className="flex-1 p-4 sm:p-5 min-w-0 lg:overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
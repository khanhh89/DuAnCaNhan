import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Kanban,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import { useAuth, type User } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  roles: User["role"][];
  end?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    to: "/staff",
    label: "Tổng quan hệ thống",
    icon: LayoutDashboard,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"],
    end: true,
  },
  {
    to: "/staff/tiep-nhan",
    label: "Tiếp nhận & Báo giá",
    icon: ClipboardPlus,
    badge: "4",
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST"],
  },
  {
    to: "/staff/workflow",
    label: "Điều phối Kanban",
    icon: Kanban,
    badge: "12",
    roles: ["ADMIN", "MANAGER", "TECHNICIAN"],
  },
  {
    to: "/staff/kho-dieu-chuyen",
    label: "Kho & Linh kiện",
    icon: Package,
    roles: ["ADMIN", "MANAGER", "TECHNICIAN"],
  },
  {
    to: "/staff/khach-hang",
    label: "Danh bạ khách hàng",
    icon: Users,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST"],
  },
  {
    to: "/staff/hanh-trinh-bao-hanh",
    label: "Bảo hành điện tử",
    icon: ShieldCheck,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"],
  },
  {
    to: "/staff/phan-quyen",
    label: "Quản trị & Phân quyền",
    icon: ShieldCheck,
    roles: ["ADMIN", "MANAGER"],
  },
];

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const visibleNav = NAV_ITEMS.filter((item) =>
    user ? item.roles.includes(user.role) : false,
  );

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 font-sans">
      {/* SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 84 : 268 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="sticky top-0 h-screen bg-[#0b1d2e] text-slate-200 flex flex-col justify-between border-r border-slate-800/80 z-30 shrink-0 select-none"
      >
        {/* Top Logo & Toggle */}
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3 overflow-hidden">
              <motion.div
                whileHover={{ rotate: 15, scale: 1.05 }}
                className="w-9 h-9 rounded-xl bg-teal-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-teal-500/30"
              >
                <Wrench size={18} />
              </motion.div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15 }}
                    className="whitespace-nowrap"
                  >
                    <div className="font-bold text-white tracking-tight text-base">
                      ServiceDesk
                    </div>
                    <div className="text-[11px] text-teal-400 font-medium">
                      Enterprise Console
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Thu gọn thanh điều hướng"
            >
              {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="p-3 space-y-1.5 mt-2">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const isActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={collapsed ? item.label : undefined}
                  className="relative flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors group"
                >
                  {/* Thanh nền active trượt mượt giữa các tab */}
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal-500/25 to-teal-400/10 border border-teal-400/30"
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon
                      size={18}
                      className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? "text-teal-400" : "text-slate-400 group-hover:text-white"
                      }`}
                    />
                    {!collapsed && (
                      <span
                        className={`truncate ${
                          isActive ? "text-white font-semibold" : "text-slate-300 group-hover:text-white"
                        }`}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>

                  {!collapsed && item.badge && (
                    <span className="relative z-10 text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile & Logout */}
        <div className="p-3 border-t border-white/10 space-y-2">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white/5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center shrink-0">
              {user?.fullName?.charAt(0).toUpperCase() ?? "A"}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.fullName ?? "Quản trị viên"}
                </p>
                <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300">
                  {user?.role ?? "ADMIN"}
                </span>
              </div>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => void handleLogout()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:text-white hover:bg-rose-500/20 border border-transparent hover:border-rose-500/30 transition-all"
          >
            <LogOut size={15} />
            {!collapsed && <span>Đăng xuất hệ thống</span>}
          </motion.button>
        </div>
      </motion.aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  toast.info("Tìm kiếm nhanh", `Đang lọc dữ liệu cho từ khóa "${searchQuery}"`);
                }
              }}
              placeholder="Tìm mã phiếu, IMEI, số điện thoại khách hàng..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100/80 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-3 relative">
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Hệ thống ổn định
            </span>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => setShowNotif((prev) => !prev)}
              className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 transition-colors"
              aria-label="Thông báo"
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
            </motion.button>

            {/* Popover Thông báo */}
            <AnimatePresence>
              {showNotif && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50"
                >
                  <div className="flex items-center justify-between mb-3">
                    <strong className="text-sm font-bold text-slate-900">
                      Cảnh báo vận hành
                    </strong>
                    <span className="text-[11px] font-semibold text-teal-600">2 mới</span>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/70">
                      <p className="font-semibold text-amber-900">
                        Phiếu SRV-261211-0024 sắp chạm ngưỡng SLA
                      </p>
                      <span className="text-amber-700">Còn 25 phút • KTV Trần Quốc Bảo</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <p className="font-semibold text-slate-800">
                        Tồn kho Pin iPhone 14 Pro xuống mức thấp
                      </p>
                      <span className="text-slate-500">Còn 3 linh kiện trong kho chính</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* PAGE CONTENT TRANSITION */}
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="flex-1 p-6 max-w-[1440px] w-full mx-auto"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
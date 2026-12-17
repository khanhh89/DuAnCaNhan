import { useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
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
  const userRole = String(userObj?.role || "Quản trị viên (Admin)");

  const [selectedBranch, setSelectedBranch] = useState("Tất cả chi nhánh");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = useMemo<NavItemConfig[]>(
    () => [
      { label: "Tổng quan Admin", to: "/staff", end: true, icon: LayoutDashboard },
      {
        label: "Quản lý Chi nhánh & Trạm",
        to: "/staff/chi-nhanh",
        icon: Building2,
        badge: "4 trạm",
      },
      { label: "Nhân sự & Phân quyền RBAC", to: "/staff/phan-quyen", icon: UserCheck },
      { label: "Khách hàng & CRM", to: "/staff/khach-hang", icon: Users },
      { label: "Tiếp nhận & Sửa chữa (Kanban)", to: "/staff/workflow", icon: ClipboardList },
      { label: "Kho & Linh kiện Liên trạm", to: "/staff/kho-dieu-chuyen", icon: Package },
      {
        label: "Bảo hành & Device Journey",
        to: "/staff/hanh-trinh-bao-hanh",
        icon: ShieldCheck,
      },
      {
        label: "Tài chính & VietQR Đối soát",
        to: "/staff/tai-chinh",
        icon: CreditCard,
      },
      {
        label: "Báo cáo & Phân tích SLA",
        to: "/staff",
        icon: BarChart3,
        comingSoon: true,
      },
      {
        label: "Cài đặt Hệ thống",
        to: "/staff/cai-dat",
        icon: Settings,
      },
    ],
    [],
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
    <aside className="w-[248px] shrink-0 bg-[#112122] text-slate-300 flex flex-col justify-between min-h-screen border-r border-white/5 select-none">
      <div>
        {/* Brand Header */}
        <div className="h-[64px] px-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#146c60] text-white flex items-center justify-center shadow-xs">
              <Wrench size={17} />
            </div>
            <span className="text-[16px] font-extrabold tracking-tight text-white">
              RepairHub
            </span>
          </div>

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
        <div className="p-4 border-b border-white/10 space-y-3">
          <div>
            <div className="text-[11px] font-extrabold tracking-wider text-slate-100 uppercase">
              REPAIRHUB ENTERPRISE
            </div>
            <div className="text-[11px] text-slate-400">Hệ thống Quản trị Chuỗi</div>
          </div>

          <button
            type="button"
            onClick={() =>
              setSelectedBranch((prev) =>
                prev === "Tất cả chi nhánh"
                  ? "Chi nhánh Hà Đông"
                  : prev === "Chi nhánh Hà Đông"
                    ? "Chi nhánh Cầu Giấy"
                    : "Tất cả chi nhánh",
              )
            }
            className="w-full px-3 py-2 rounded-lg bg-[#192f31] border border-white/10 flex items-center justify-between text-left hover:border-teal-500/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Globe size={15} className="text-teal-400 shrink-0" />
              <div className="truncate">
                <div className="text-xs font-bold text-white truncate">{selectedBranch}</div>
                <div className="text-[10px] text-slate-400">(Multi-Branch)</div>
              </div>
            </div>
            <ChevronDown size={14} className="text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1" aria-label="Điều hướng nội bộ">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => {
                  const highlight = isActive && !item.comingSoon;
                  return `w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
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
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          size={15}
                          className={highlight ? "text-teal-300 shrink-0" : "shrink-0"}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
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
      <div className="p-3.5 border-t border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-emerald-700 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{userName}</div>
              <div className="text-[10.5px] text-slate-400 truncate">{userRole}</div>
            </div>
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
    <div className="min-h-screen w-full bg-[#f4f7f8] text-slate-900 flex font-sans">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">{sidebarContent}</div>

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
      <div className="flex-1 flex flex-col min-w-0">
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

            <button
              type="button"
              onClick={() => navigate("/staff/workflow")}
              className="relative w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hidden sm:flex items-center justify-center text-slate-600 cursor-pointer"
              aria-label="Thông báo"
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#c84b11]" />
            </button>
          </div>
        </header>

        {/* Child Routes */}
        <main className="flex-1 p-4 sm:p-5 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
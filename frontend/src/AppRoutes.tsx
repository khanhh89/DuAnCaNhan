import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import type { UserProfile } from "./api/types";
import { useAuth } from "./context/AuthContext";
import PublicLayout from "./layouts/PublicLayout";

const StaffLayout = lazy(() => import("./layouts/StaffLayout"));
const LandingPage = lazy(() => import("./pages/public/LandingPage"));
const LoginPage = lazy(() => import("./pages/public/LoginPage"));
const CustomerPortalPage = lazy(() => import("./pages/public/CustomerPortalPage"));

const DashboardPage = lazy(() => import("./pages/staff/DashboardPage"));
const IntakePage = lazy(() => import("./pages/staff/IntakePage"));
const CustomerDirectoryPage = lazy(() => import("./pages/staff/CustomerDirectoryPage"));
const WorkflowKanbanPage = lazy(() => import("./pages/staff/WorkflowKanbanPage"));
const InventoryTransferPage = lazy(() => import("./pages/staff/InventoryTransferPage"));
const WarrantyJourneyPage = lazy(() => import("./pages/staff/WarrantyJourneyPage"));
const AdminRbacPage = lazy(() => import("./pages/staff/AdminRbacPage"));

type Role = UserProfile["role"];

function ProtectedStaff() {
  const { user } = useAuth();
  return user ? <StaffLayout /> : <Navigate to="/login" replace />;
}

function RequireRoles({ allowedRoles }: { allowedRoles: Role[] }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/staff" replace />;
  }
  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="page-loading">Đang tải RepairHub...</div>}>
      <Routes>
        {/* Nhóm trang công khai */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/tra-cuu" element={<CustomerPortalPage />} />
        </Route>

        {/* Nhóm trang vận hành nội bộ */}
        <Route path="/staff" element={<ProtectedStaff />}>
          <Route index element={<DashboardPage />} />

          {/* Tiếp nhận & Khách hàng: Lễ tân, Quản lý, Admin */}
          <Route element={<RequireRoles allowedRoles={["ADMIN", "MANAGER", "RECEPTIONIST"]} />}>
            <Route path="tiep-nhan" element={<IntakePage />} />
            <Route path="khach-hang" element={<CustomerDirectoryPage />} />
          </Route>

          {/* Xử lý sửa chữa & Kho linh kiện: Kỹ thuật viên, Quản lý, Admin */}
          <Route element={<RequireRoles allowedRoles={["ADMIN", "MANAGER", "TECHNICIAN"]} />}>
            <Route path="workflow" element={<WorkflowKanbanPage />} />
            <Route path="kho-dieu-chuyen" element={<InventoryTransferPage />} />
          </Route>

          {/* Hành trình bảo hành: Tất cả nhân viên nội bộ */}
          <Route path="hanh-trinh-bao-hanh" element={<WarrantyJourneyPage />} />

          {/* Phân quyền & Quản trị hệ thống: Quản lý (xem) & Admin */}
          <Route element={<RequireRoles allowedRoles={["ADMIN", "MANAGER"]} />}>
            <Route path="phan-quyen" element={<AdminRbacPage />} />
          </Route>
        </Route>

        {/* Điều hướng mặc định nếu sai đường dẫn */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
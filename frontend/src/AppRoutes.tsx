import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import type { UserProfile } from "./api/types";
import { useAuth } from "./context/AuthContext";
import PublicLayout from "./layouts/PublicLayout";

const StaffLayout = lazy(() => import("./layouts/StaffLayout"));
const LandingPage = lazy(() => import("./pages/public/LandingPage"));
const LoginPage = lazy(() => import("./pages/public/LoginPage"));
const OAuthCallbackPage = lazy(() => import("./pages/public/OAuthCallbackPage"));
const CustomerPortalPage = lazy(() => import("./pages/public/CustomerPortalPage"));

const DashboardPage = lazy(() => import("./pages/staff/DashboardPage"));
const BranchManagementPage = lazy(() => import("./pages/staff/BranchManagementPage"));
const IntakePage = lazy(() => import("./pages/staff/IntakePage"));
const CustomerDirectoryPage = lazy(() => import("./pages/staff/CustomerDirectoryPage"));
const WorkflowKanbanPage = lazy(() => import("./pages/staff/WorkflowKanbanPage"));
const InventoryTransferPage = lazy(() => import("./pages/staff/InventoryTransferPage"));
const WarrantyJourneyPage = lazy(() => import("./pages/staff/WarrantyJourneyPage"));
const FinanceReconciliationPage = lazy(() => import("./pages/staff/FinanceReconciliationPage"));
const AdminRbacPage = lazy(() => import("./pages/staff/AdminRbacPage"));
const SystemSettingsPage = lazy(() => import("./pages/staff/SystemSettingsPage"));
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
          <Route path="/auth/callback/:provider" element={<OAuthCallbackPage />} />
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

          {/* Xử lý sửa chữa: Kỹ thuật viên, Lễ tân, Quản lý, Admin */}
          <Route element={<RequireRoles allowedRoles={["ADMIN", "MANAGER", "RECEPTIONIST", "TECHNICIAN"]} />}>
            <Route path="workflow" element={<WorkflowKanbanPage />} />
          </Route>

          {/* Kho linh kiện: Kỹ thuật viên, Quản lý, Admin */}
          <Route element={<RequireRoles allowedRoles={["ADMIN", "MANAGER", "TECHNICIAN"]} />}>
            <Route path="kho-dieu-chuyen" element={<InventoryTransferPage />} />
          </Route>

          {/* Hành trình bảo hành: Tất cả nhân viên nội bộ */}
          <Route path="hanh-trinh-bao-hanh" element={<WarrantyJourneyPage />} />

          {/* Quản lý chi nhánh, tài chính, phân quyền & quản trị: Quản lý & Admin */}
          <Route element={<RequireRoles allowedRoles={["ADMIN", "MANAGER"]} />}>
            <Route path="chi-nhanh" element={<BranchManagementPage />} />
            <Route path="tai-chinh" element={<FinanceReconciliationPage />} />
            <Route path="phan-quyen" element={<AdminRbacPage />} />
            <Route path="cai-dat" element={<SystemSettingsPage />} />
          </Route>
        </Route>

        {/* Điều hướng mặc định nếu sai đường dẫn */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
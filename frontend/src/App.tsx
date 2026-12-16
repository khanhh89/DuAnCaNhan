import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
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

function ProtectedStaff() {
  const { user } = useAuth();
  return user ? <StaffLayout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Suspense fallback={<div className="page-loading">Đang tải RepairHub...</div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/tra-cuu" element={<CustomerPortalPage />} />
        </Route>
        <Route path="/staff" element={<ProtectedStaff />}>
          <Route index element={<DashboardPage />} />
          <Route path="tiep-nhan" element={<IntakePage />} />
          <Route path="khach-hang" element={<CustomerDirectoryPage />} />
          <Route path="workflow" element={<WorkflowKanbanPage />} />
          <Route path="kho-dieu-chuyen" element={<InventoryTransferPage />} />
          <Route path="hanh-trinh-bao-hanh" element={<WarrantyJourneyPage />} />
          <Route path="phan-quyen" element={<AdminRbacPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

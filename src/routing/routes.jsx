import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../Components/layout/AppLayout.jsx";
import AdminDashboard from "../Components/pages/AdminDashboard.jsx";
import CampaignDetail from "../Components/pages/CampaignDetails.jsx";
import CampaignList from "../Components/pages/CampaignList.jsx";
import CreateCampaign from "../Components/pages/CreateCampaign.jsx";
import Dashboard from "../Components/pages/Dashboard.jsx";
import EditCampaign from "../Components/pages/EditCampaign.jsx";
import Login from "../Components/pages/Login.jsx";
import UserManagement from "../Components/pages/UserManagement.jsx";
import { useAuth } from "../auth/useAuth.js";
import { ProtectedRoute } from "./protectedRoute.jsx";

function HomeRoute() {
  const { currentUser } = useAuth();

  if (["admin", "superadmin"].includes(currentUser?.role)) {
    return <Navigate to="/admin" replace />;
  }

  return <Dashboard />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="campaigns" element={<CampaignList />} />
          <Route path="campaigns/:campaignId" element={<CampaignDetail />} />

          <Route
            element={<ProtectedRoute allowedRoles={["admin", "superadmin"]} />}
          >
            <Route path="campaigns/new" element={<CreateCampaign />} />
            <Route path="campaigns/:campaignId/edit" element={<EditCampaign />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route
              path="admin-monitor"
              element={<AdminDashboard showAnalytics={false} />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["superadmin"]} />}>
            <Route
              path="super-admin"
              element={<AdminDashboard showAnalytics={false} />}
            />
            <Route path="users" element={<UserManagement />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

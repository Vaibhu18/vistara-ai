import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/features/auth/authContext";
import PublicLayout from "@/components/layout/PublicLayout";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { PageLoader } from "@/components/reusables";
import { Button } from "@/components/ui/button";
import HomePage from "@/pages/public/HomePage";
import LoginPage from "@/pages/auth/LoginPage";

const PropertiesPage = lazy(() => import("@/pages/public/PropertiesPage"));
const PropertyDetailPage = lazy(() => import("@/pages/public/PropertyDetailPage"));
const DashboardOverview = lazy(() => import("@/pages/dashboard/DashboardOverview"));
const PropertiesManager = lazy(() => import("@/pages/dashboard/PropertiesManager"));
const LeadsManager = lazy(() => import("@/pages/dashboard/LeadsManager"));
const ConversationsPage = lazy(() => import("@/pages/dashboard/ConversationsPage"));
const EmployeesPage = lazy(() => import("@/pages/dashboard/EmployeesPage"));
const ProfilePage = lazy(() => import("@/pages/dashboard/ProfilePage"));

/** Admin-only pages: employees are sent back to the dashboard (the API enforces this too). */
function AdminOnly({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/dashboard" replace />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <p className="text-5xl font-semibold text-primary">404</p>
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">The page you are looking for doesn't exist or has moved.</p>
      <Button asChild><Link to="/">Back to home</Link></Button>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="properties" element={<PropertiesManager />} />
            <Route path="leads" element={<LeadsManager />} />
            <Route path="conversations" element={<ConversationsPage />} />
            <Route path="employees" element={<AdminOnly><EmployeesPage /></AdminOnly>} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route element={<PublicLayout />}><Route path="*" element={<NotFound />} /></Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

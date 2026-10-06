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
const DevelopersPage = lazy(() => import("@/pages/public/DevelopersPage"));
const LocationsPage = lazy(() => import("@/pages/public/LocationsPage"));
const LocationDetailPage = lazy(() => import("@/pages/public/LocationDetailPage"));
const AboutPage = lazy(() => import("@/pages/public/AboutPage"));
const ContactPage = lazy(() => import("@/pages/public/ContactPage"));

const DashboardOverview = lazy(() => import("@/pages/dashboard/DashboardOverview"));
const BuilderOverview = lazy(() => import("@/pages/dashboard/BuilderOverview"));
const PropertiesManager = lazy(() => import("@/pages/dashboard/PropertiesManager"));
const LeadsManager = lazy(() => import("@/pages/dashboard/LeadsManager"));
const ConversationsPage = lazy(() => import("@/pages/dashboard/ConversationsPage"));
const EmployeesPage = lazy(() => import("@/pages/dashboard/EmployeesPage"));
const ListingRequestsPage = lazy(() => import("@/pages/dashboard/ListingRequestsPage"));
const ProfilePage = lazy(() => import("@/pages/dashboard/ProfilePage"));

/** Route overview based on role (Builder gets dedicated builder analytics) */
function RoleOverview() {
  const { isBuilder } = useAuth();
  return isBuilder ? <BuilderOverview /> : <DashboardOverview />;
}

/** Admin-only pages: employees and builders are sent back to the dashboard (the API enforces this too). */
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
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-28 text-center">
      <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
        404 Property / Page Missing
      </span>
      <h1 className="text-3xl font-black text-foreground">Address not found</h1>
      <p className="text-xs sm:text-sm text-muted-foreground max-w-sm">
        The real estate listing or page you requested may have been relocated or updated.
      </p>
      <div className="pt-2 flex gap-3">
        <Button asChild className="rounded-xl px-5 h-10 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90">
          <Link to="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-xl px-5 h-10 text-xs font-semibold">
          <Link to="/properties">Explore Properties</Link>
        </Button>
      </div>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/developers" element={<DevelopersPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/locations/:slug" element={<LocationDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<RoleOverview />} />
            <Route path="properties" element={<PropertiesManager />} />
            <Route path="leads" element={<LeadsManager />} />
            <Route path="conversations" element={<ConversationsPage />} />
            <Route path="listing-requests" element={<AdminOnly><ListingRequestsPage /></AdminOnly>} />
            <Route path="employees" element={<AdminOnly><EmployeesPage /></AdminOnly>} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route element={<PublicLayout />}>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

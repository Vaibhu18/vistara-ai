import { useState } from "react";
import { Navigate, NavLink, Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import {
  IoMenu,
  IoClose,
  IoLogOutOutline,
  IoOpenOutline,
  IoShieldCheckmarkOutline,
  IoPulseOutline,
  IoChevronForward,
} from "react-icons/io5";
import { toast } from "sonner";
import { Brand } from "./PublicLayout";
import { PageLoader } from "@/components/reusables";
import { useAuth } from "@/features/auth/authContext";
import { NAVIGATION } from "@/config/navigation";
import { cn } from "@/lib/utils";

function Sidebar({ onNavigate }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAVIGATION.filter((i) => !i.adminOnly || isAdmin);

  const signOut = async () => {
    await logout();
    toast.success("Signed out successfully");
    navigate("/login");
  };

  return (
    <div className="flex h-full flex-col bg-[#070D24] text-white border-r border-slate-800">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Brand light />
      </div>

      {/* Role Indicator Strip */}
      <div className="mx-3 mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs flex items-center justify-between">
        <span className="text-slate-400 font-medium">Access Role:</span>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 font-bold uppercase tracking-wider text-[10px]",
            isAdmin
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30",
          )}
        >
          {isAdmin ? "Admin Console" : "Employee"}
        </span>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto p-3" aria-label="Dashboard">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all",
                isActive
                  ? "bg-primary text-white shadow-sm shadow-primary/30"
                  : "text-slate-300 hover:bg-white/10 hover:text-white",
              )
            }
          >
            <item.icon className="size-4 shrink-0" />
            <span>{item.title}</span>
          </NavLink>
        ))}

        <div className="pt-2">
          <Link
            to="/properties"
            target="_blank"
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <IoOpenOutline className="size-4" />
              <span>Public Property Site</span>
            </span>
            <span className="text-[10px] text-cyan-400 font-mono">Live ↗</span>
          </Link>
        </div>
      </nav>

      {/* User Session Footer */}
      <div className="border-t border-white/10 p-3 bg-slate-900/60">
        <div className="mb-2 flex items-center gap-3 px-2 py-1">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-cyan-400 text-sm font-bold text-white shadow-xs">
            {user?.name?.[0]?.toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-destructive/20 hover:text-red-400 transition-colors cursor-pointer"
        >
          <IoLogOutOutline className="size-4" />
          <span>Sign out of session</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (isLoading) return <PageLoader label="Checking your session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;

  const current = NAVIGATION.find((n) =>
    n.end ? location.pathname === n.path : location.pathname.startsWith(n.path) && n.path !== "/dashboard",
  );

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-in slide-in-from-left duration-200">
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md lg:px-8">
        <div className="flex items-center gap-3">
          <button
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden cursor-pointer"
            onClick={() => setOpen((o) => !o)}
            aria-label="Open menu"
          >
            {open ? <IoClose className="size-6" /> : <IoMenu className="size-6" />}
          </button>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>Portal</span>
            <IoChevronForward className="size-3 text-muted-foreground/60" />
            <span className="text-sm font-bold text-foreground">{current?.title || "Dashboard"}</span>
          </div>
        </div>

        {/* Live Engine Status Badge */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span>Gemini AI Engine Active</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border/60 pb-5">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

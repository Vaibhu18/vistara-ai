import { Link, useLocation } from "react-router-dom";
import { ChevronDown, PanelLeftOpen, Calendar, Sparkles } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AccountMenuContent, UserAvatar } from "@/components/account/AccountMenu";
import { useAuth } from "@/features/auth/authContext";
import { useSidebar } from "@/components/ui/sidebar";
import { getRouteDetails } from "@/config/navigation";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { RiDashboardLine } from "react-icons/ri";

const TopBar = () => {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const { user, isAdmin } = useAuth();

  const routeInfo = getRouteDetails(pathname);
  const isDashboard = pathname === "/dashboard" || !routeInfo;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const name = user?.name || "Staff Member";
  const firstName = name.split(" ")[0];
  const role = isAdmin ? "Admin Console" : user?.role === "BUILDER" ? "Builder Partner" : "Employee";
  const initials = (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const RouteIcon = routeInfo?.icon;

  return (
    <header className="sticky top-0 z-20 flex h-13 w-full items-center justify-between border-b border-border bg-background/90 px-3 sm:px-5 backdrop-blur-md select-none transition-colors">
      {/* ── LEFT: Dynamic Breadcrumb or Greeting ── */}
      <div className="flex items-center gap-2.5 min-w-0 mr-2">
        <button
          type="button"
          onClick={() => setOpenMobile(true)}
          aria-label="Open menu"
          className="flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-hidden transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          <PanelLeftOpen className="size-4.5" strokeWidth={1.75} />
        </button>

        {isDashboard ? (
          <div className="flex items-center gap-2 min-w-0 leading-tight">
            <span className="font-extrabold text-[15px] sm:text-[16px] tracking-tight text-foreground truncate">
              {getGreeting()}, {firstName}
            </span>
            <span className="hidden sm:inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              Live Portal
            </span>
          </div>
        ) : (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] min-w-0"
          >
            <Link
              to="/dashboard"
              className="text-muted-foreground hover:text-foreground transition-colors hidden sm:flex items-center gap-1 shrink-0 font-medium"
              title="Dashboard"
            >
              <RiDashboardLine className="size-3.5" />
              <span className="hidden md:inline">Dashboard</span>
            </Link>

            <span className="text-muted-foreground/40 hidden sm:inline">/</span>

            {routeInfo?.group && (
              <>
                <span className="text-muted-foreground text-[11px] font-semibold uppercase tracking-wider hidden md:inline truncate">
                  {routeInfo.group}
                </span>
                <span className="text-muted-foreground/40 hidden md:inline">/</span>
              </>
            )}

            <div className="flex items-center gap-1.5 font-bold text-foreground text-xs sm:text-sm truncate">
              {RouteIcon && <RouteIcon className="size-3.75 text-primary shrink-0" />}
              <span className="truncate">{routeInfo?.title || "Page"}</span>
            </div>
          </nav>
        )}
      </div>

      {/* ── RIGHT: Status, Date, Theme, User Profile ── */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Gemini Engine Active Pill */}
        <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span>Gemini AI Voice Active</span>
        </div>

        {/* Date Pill */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/40 border border-border/60 text-xs font-medium text-muted-foreground">
          <Calendar className="size-3.5 text-muted-foreground" />
          <span className="text-[11px] tabular-nums">{currentDate}</span>
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* User Account Trigger */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Account menu for ${name}`}
              className="group flex h-9 cursor-pointer items-center gap-2 rounded-lg p-1 outline-hidden transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted sm:pr-2"
            >
              <UserAvatar initials={initials} className="size-7 text-[11px]" />
              <span className="hidden min-w-0 flex-col text-left leading-tight sm:flex">
                <span className="max-w-32 truncate text-xs font-bold text-foreground">{name}</span>
                <span className="truncate text-[10px] text-muted-foreground">{role}</span>
              </span>
              <ChevronDown
                className="hidden size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180 sm:block"
                strokeWidth={2}
              />
            </button>
          </DropdownMenuTrigger>
          <AccountMenuContent side="bottom" align="end" sideOffset={8} />
        </DropdownMenu>
      </div>
    </header>
  );
};

export default TopBar;

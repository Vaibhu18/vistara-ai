import { PanelLeftClose } from "lucide-react";
import { SidebarHeader, useSidebar } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import logoImg from "@/assets/logo-mark.png";

const LogoTile = ({ className }) => (
  <span
    className={cn(
      "flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sidebar-border bg-white shadow-2xs dark:bg-slate-900/80 dark:border-white/10",
      className,
    )}
  >
    <img src={logoImg} alt="Vistara AI" className="size-4/5 object-contain" />
  </span>
);

const Header = () => {
  const { state, isMobile, toggleSidebar, setOpenMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  if (isCollapsed) {
    return (
      <SidebarHeader className="items-center px-0 pt-3.5 pb-2">
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <span className="flex size-10 items-center justify-center cursor-pointer">
              <LogoTile className="size-8.5" />
            </span>
          </TooltipTrigger>
          <TooltipContent side="right" className="text-xs font-semibold">
            Vistara AI · Real Estate Voice Platform
          </TooltipContent>
        </Tooltip>
      </SidebarHeader>
    );
  }

  return (
    <SidebarHeader
      className={cn(
        "flex-row items-center gap-1 pb-2 border-b border-sidebar-border/60",
        isMobile ? "pt-3 pr-2 pl-4" : "px-3.5 pt-3.5",
      )}
    >
      <div
        className={cn(
          "flex h-12 min-w-0 flex-1 items-center gap-2.5",
          !isMobile && "px-1",
        )}
      >
        <LogoTile className={isMobile ? "size-9" : "size-8.5"} />
        <div className="flex min-w-0 flex-col leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-extrabold tracking-tight text-sidebar-strong">
              Vistara<span className="text-primary font-bold">.ai</span>
            </span>
          </div>
          <span className="truncate text-[11px] font-medium text-sidebar-muted">
            Where Real Estate Meets AI
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={isMobile ? () => setOpenMobile(false) : toggleSidebar}
        aria-label={isMobile ? "Close menu" : "Collapse sidebar (Ctrl B)"}
        title={isMobile ? undefined : "Collapse sidebar (Ctrl B)"}
        className={cn(
          "flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-sidebar-muted outline-hidden transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          isMobile ? "size-10" : "size-8",
        )}
      >
        <PanelLeftClose
          className={isMobile ? "size-5" : "size-4.5"}
          strokeWidth={1.75}
        />
      </button>
    </SidebarHeader>
  );
};

export default Header;

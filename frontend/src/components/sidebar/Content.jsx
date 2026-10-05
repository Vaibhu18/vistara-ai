import { Fragment } from "react";
import { Link, useLocation } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import {
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/authContext";
import { NAVIGATIONS, isItemActive } from "@/config/navigation";

const ITEM_BASE =
  "group/item flex w-full cursor-pointer items-center font-medium text-sidebar-foreground outline-hidden transition-all select-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring";
const ITEM_ACTIVE =
  "bg-sidebar-active font-semibold text-sidebar-active-foreground shadow-2xs hover:bg-sidebar-active hover:text-sidebar-active-foreground";
const ICON_MUTED = "text-sidebar-muted group-hover/item:text-sidebar-accent-foreground";

const GroupLabel = ({ children, isMobile }) => (
  <div
    className={cn(
      "flex items-center text-[10.5px] font-bold tracking-[0.08em] text-sidebar-muted uppercase select-none",
      isMobile ? "h-6 px-3" : "h-5.5 px-2.5",
    )}
  >
    {children}
  </div>
);

/* Collapsed rail items */
const RailItem = ({ item, pathname, onNavigate }) => {
  const Icon = item.icon;
  const active = isItemActive(pathname, item);
  const className = cn(
    "flex size-9.5 cursor-pointer items-center justify-center rounded-xl text-sidebar-muted outline-hidden transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
    active && "bg-sidebar-active text-sidebar-active-foreground font-semibold shadow-2xs hover:bg-sidebar-active hover:text-sidebar-active-foreground",
  );

  return (
    <SidebarMenuItem>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <Link
            to={item.path}
            onClick={onNavigate}
            aria-label={item.title}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            <Icon className="size-4.5" strokeWidth={1.8} />
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right" className="text-xs font-semibold">
          {item.title}
        </TooltipContent>
      </Tooltip>
    </SidebarMenuItem>
  );
};

/* Expanded sidebar items */
const NavItem = ({ item, pathname, isMobile, onNavigate }) => {
  const Icon = item.icon;
  const active = isItemActive(pathname, item);
  const size = isMobile
    ? "h-10.5 gap-3 rounded-xl px-3 text-sm"
    : "h-9 gap-2.5 rounded-lg px-2.5 text-[13px]";
  const iconSize = isMobile ? "size-4.5" : "size-4";

  return (
    <SidebarMenuItem>
      <Link
        to={item.path}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(ITEM_BASE, size, active && ITEM_ACTIVE)}
      >
        <Icon
          className={cn(iconSize, "shrink-0", !active && ICON_MUTED)}
          strokeWidth={active ? 2 : 1.75}
        />
        <span className="truncate">{item.title}</span>
      </Link>
    </SidebarMenuItem>
  );
};

const Content = () => {
  const { pathname } = useLocation();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { isAdmin } = useAuth();
  const isCollapsed = state === "collapsed" && !isMobile;

  const handleNavClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  const filteredGroups = NAVIGATIONS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.adminOnly || isAdmin),
  })).filter((group) => group.items.length > 0);

  if (isCollapsed) {
    return (
      <SidebarContent className="items-center gap-0 px-0 pt-3 pb-2 group-data-[collapsible=icon]:overflow-y-auto">
        {filteredGroups.map((group, gi) => (
          <Fragment key={group.label}>
            {gi > 0 && (
              <div aria-hidden="true" className="my-2 h-px w-6 shrink-0 bg-sidebar-border" />
            )}
            <SidebarGroup className="items-center p-0">
              <SidebarMenu aria-label={group.label} className="items-center gap-1">
                {group.items.map((item) => (
                  <RailItem
                    key={item.title}
                    item={item}
                    pathname={pathname}
                    onNavigate={handleNavClick}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </Fragment>
        ))}

        <div aria-hidden="true" className="my-2 h-px w-6 shrink-0 bg-sidebar-border" />

        <SidebarGroup className="items-center p-0">
          <SidebarMenu className="items-center">
            <SidebarMenuItem>
              <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                  <Link
                    to="/properties"
                    target="_blank"
                    aria-label="Public Property Website"
                    className="flex size-9.5 cursor-pointer items-center justify-center rounded-xl text-sidebar-muted outline-hidden transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <ExternalLink className="size-4" strokeWidth={1.8} />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs font-semibold">
                  Public Property Site ↗
                </TooltipContent>
              </Tooltip>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    );
  }

  return (
    <SidebarContent className={cn("pt-1 pb-2", isMobile ? "gap-2.5 px-3" : "gap-3 px-3")}>
      {filteredGroups.map((group) => (
        <SidebarGroup key={group.label} className="gap-1 p-0">
          {!group.hideLabel && <GroupLabel isMobile={isMobile}>{group.label}</GroupLabel>}
          <SidebarMenu aria-label={group.label} className="gap-0.5">
            {group.items.map((item) => (
              <NavItem
                key={item.title}
                item={item}
                pathname={pathname}
                isMobile={isMobile}
                onNavigate={handleNavClick}
              />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      ))}

      {/* Public Site Link */}
      <div className="pt-2 mt-auto border-t border-sidebar-border/60">
        <Link
          to="/properties"
          target="_blank"
          className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-strong transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="size-3.5" />
            <span>Public Property Site</span>
          </span>
          <span className="text-[10px] font-bold text-primary font-mono">Live ↗</span>
        </Link>
      </div>
    </SidebarContent>
  );
};

export default Content;

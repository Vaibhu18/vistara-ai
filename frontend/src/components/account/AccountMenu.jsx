import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, Monitor, Moon, Sun, User } from "lucide-react";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/authContext";
import { useTheme } from "@/components/theme/theme-context";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export const UserAvatar = ({ initials, className }) => (
  <span
    className={cn(
      "flex shrink-0 items-center justify-center rounded-lg bg-sidebar-active font-bold text-sidebar-active-foreground ring-1 ring-sidebar-border",
      className,
    )}
  >
    {initials}
  </span>
);

export const AccountMenuContent = ({ className, ...props }) => {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const name = user?.name || "Staff Member";
  const email = user?.email || "";
  const role = isAdmin ? "Administrator" : "Employee";
  const initials = (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Signed out of session");
    } catch {}
    navigate("/login", { replace: true });
  };

  return (
    <DropdownMenuContent className={cn("w-64 rounded-xl p-1.5 shadow-xl border-border bg-popover", className)} {...props}>
      <div className="flex items-center gap-2.5 px-2.5 pt-2 pb-2.5">
        <UserAvatar initials={initials} className="size-9 text-xs" />
        <div className="flex min-w-0 flex-col gap-0.5 leading-tight">
          <span className="truncate text-sm font-bold text-foreground">{name}</span>
          {email && <span className="truncate text-[11px] text-muted-foreground">{email}</span>}
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {role}
          </span>
        </div>
      </div>

      <DropdownMenuSeparator className="mx-1 my-1" />

      <DropdownMenuItem asChild className="h-8.5 cursor-pointer gap-2 rounded-lg px-2.5 text-xs font-medium">
        <Link to="/dashboard/profile">
          <User className="size-3.75 text-muted-foreground" />
          <span>My Profile Settings</span>
        </Link>
      </DropdownMenuItem>

      <div className="flex h-9 items-center justify-between gap-2 px-2.5 text-xs text-muted-foreground">
        <span>Theme</span>
        <div role="group" aria-label="Theme" className="flex gap-0.5 rounded-lg bg-muted p-0.5">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-label={option.label}
                title={option.label}
                onClick={(e) => {
                  e.preventDefault();
                  setTheme(option.value);
                }}
                className={cn(
                  "flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground",
                  selected && "bg-card text-foreground shadow-xs font-semibold",
                )}
              >
                <Icon className="size-3.5" />
              </button>
            );
          })}
        </div>
      </div>

      <DropdownMenuSeparator className="mx-1 my-1" />

      <DropdownMenuItem
        onSelect={handleLogout}
        className="h-8.5 cursor-pointer gap-2 rounded-lg px-2.5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive"
      >
        <LogOut className="size-3.75" />
        <span>Sign Out</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
};

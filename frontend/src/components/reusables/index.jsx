import { IoAlertCircleOutline, IoChevronBack, IoChevronForward, IoFileTrayOutline } from "react-icons/io5";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Spinner({ className }) {
  return <span role="status" aria-label="Loading" className={cn("inline-block size-5 animate-spin rounded-full border-2 border-primary border-t-transparent", className)} />;
}

export function PageLoader({ label = "Loading…" }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
      <Spinner className="size-8" />
      {label}
    </div>
  );
}

export function EmptyState({ icon: Icon = IoFileTrayOutline, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"><Icon className="size-5" /></span>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
      <IoAlertCircleOutline className="size-7 text-destructive" />
      <p className="text-sm font-medium">{message}</p>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function Pagination({ page, totalPages, totalCount, onPage, label = "results" }) {
  if (!totalPages || totalPages <= 1) {
    return totalCount ? <p className="px-1 text-xs text-muted-foreground">{totalCount} {label}</p> : null;
  }
  return (
    <div className="flex items-center justify-between gap-3 px-1">
      <p className="text-xs text-muted-foreground">{totalCount} {label} · page {page} of {totalPages}</p>
      <div className="flex gap-1.5">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><IoChevronBack /></Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page"><IoChevronForward /></Button>
      </div>
    </div>
  );
}

const TONES = {
  neutral: "bg-muted text-muted-foreground border border-border/80",
  blue: "bg-primary/10 text-primary border border-primary/20",
  green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25",
  red: "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/25",
  violet: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-500/25",
};

export function Pill({ tone = "neutral", className, children }) {
  return <span className={cn("inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-medium", TONES[tone], className)}>{children}</span>;
}

const LEAD_STATUS = {
  NEW: ["blue", "New"], CONTACTED: ["violet", "Contacted"], FOLLOW_UP: ["amber", "Follow-up"],
  SITE_VISIT: ["green", "Site visit"], CONVERTED: ["green", "Converted"], LOST: ["neutral", "Lost"],
};
export const LEAD_STATUS_OPTIONS = Object.entries(LEAD_STATUS).map(([value, [, label]]) => ({ value, label }));
export function LeadStatusPill({ status }) {
  const [tone, label] = LEAD_STATUS[status] || ["neutral", status];
  return <Pill tone={tone}>{label}</Pill>;
}

export function TemperaturePill({ temperature, score }) {
  if (!temperature) return <span className="text-xs text-muted-foreground">Not scored</span>;
  const tone = { HOT: "red", WARM: "amber", COLD: "blue" }[temperature];
  return <Pill tone={tone}>{temperature === "HOT" ? "Hot" : temperature === "WARM" ? "Warm" : "Cold"}{score != null ? ` · ${score}` : ""}</Pill>;
}

const CALL_STATUS = {
  NOT_STARTED: ["neutral", "No AI call"], IN_PROGRESS: ["blue", "In progress"], COMPLETED: ["green", "Completed"],
  FAILED: ["red", "Failed"], DECLINED: ["amber", "Declined"], MISSED: ["amber", "Missed"],
  INITIATED: ["neutral", "Initiated"], RINGING: ["blue", "Ringing"],
};
export function CallStatusPill({ status }) {
  const [tone, label] = CALL_STATUS[status] || ["neutral", status];
  return <Pill tone={tone}>{label}</Pill>;
}

export function Stat({ label, value, icon: Icon, hint, tone = "blue" }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon && <span className={cn("flex size-8 items-center justify-center rounded-lg", TONES[tone])}><Icon className="size-4" /></span>}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value ?? "—"}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export const formatDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) => (d ? new Date(d).toLocaleDateString("en-IN", opts) : "—");
export const formatDateTime = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—");
export const formatDuration = (s) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "0:00");
export const formatInr = (n) => (n ? `₹${Math.round(n).toLocaleString("en-IN")}` : "—");
export const apiError = (err, fallback = "Something went wrong. Please try again.") => err?.response?.data?.message || fallback;

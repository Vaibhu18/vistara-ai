import { useId } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, AlertCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const WidgetSkeleton = ({ rows = 4 }) => (
  <div className="space-y-3" role="status" aria-label="Loading">
    {Array.from({ length: rows }, (_, index) => (
      <Skeleton key={index} className="h-6 w-full" style={{ opacity: 1 - index * 0.15 }} />
    ))}
  </div>
);

export const EmptyState = ({ title = "Nothing to show", hint, className }) => (
  <div className={cn("flex flex-col items-center justify-center gap-1 py-10 text-center", className)}>
    <p className="text-sm font-semibold text-foreground">{title}</p>
    {hint && <p className="max-w-xs text-xs text-muted-foreground">{hint}</p>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div role="alert" className="flex flex-col items-center justify-center gap-2 py-8 text-center">
    <AlertCircle className="size-5 text-destructive" aria-hidden="true" />
    <p className="text-sm font-semibold text-foreground">Could not load this section</p>
    {message && <p className="max-w-xs text-xs text-muted-foreground">{message}</p>}
    {onRetry && (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="mt-1 h-8 cursor-pointer text-xs"
      >
        <RefreshCw className="size-3.5" />
        Try again
      </Button>
    )}
  </div>
);

const DashCard = ({
  title,
  subtitle,
  actions,
  href,
  hrefLabel = "View all",
  loading = false,
  error,
  isEmpty = false,
  emptyTitle = "Nothing to show",
  emptyHint,
  skeletonRows = 4,
  onRetry,
  className,
  headerClassName,
  children,
}) => {
  const headingId = useId();

  let body = children;
  if (loading) body = <WidgetSkeleton rows={skeletonRows} />;
  else if (error) body = <ErrorState message={error} onRetry={onRetry} />;
  else if (isEmpty) body = <EmptyState title={emptyTitle} hint={emptyHint} />;

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-2xs transition-colors",
        className,
      )}
    >
      <header
        className={cn(
          "flex items-start justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5",
          headerClassName,
        )}
      >
        <div className="min-w-0">
          <h2 id={headingId} className="text-[11px] font-bold tracking-[0.08em] text-primary uppercase">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {actions}
          {href && (
            <Link
              to={href}
              className="inline-flex h-7 items-center gap-0.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground outline-hidden transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>{hrefLabel}</span>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </header>

      <div className="flex-1 p-4 sm:p-5">{body}</div>
    </section>
  );
};

export default DashCard;

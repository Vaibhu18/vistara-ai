import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const VALUE_TONES = {
  positive: "text-emerald-600 dark:text-emerald-400",
  negative: "text-red-600 dark:text-red-400",
  warning: "text-amber-600 dark:text-amber-400",
  primary: "text-primary",
  neutral: "text-foreground",
};

export const KpiCard = ({
  label,
  value,
  caption,
  hint,
  icon: Icon,
  tone = "neutral",
  solid = false,
  href,
  loading = false,
  title,
  className,
}) => {
  const Comp = href ? Link : "div";
  const muted = solid ? "text-primary-foreground/80" : "text-muted-foreground";

  return (
    <Comp
      {...(href ? { to: href } : {})}
      title={title}
      className={cn(
        "group relative flex min-w-0 flex-col rounded-xl border p-4 sm:p-5 transition-all select-none",
        solid
          ? "border-primary bg-primary text-primary-foreground shadow-sm"
          : "border-border bg-card shadow-2xs hover:border-border/80 hover:shadow-xs",
        href &&
          (solid
            ? "outline-hidden hover:opacity-95 focus-visible:ring-2 focus-visible:ring-ring"
            : "outline-hidden hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring"),
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-[11px] font-bold tracking-[0.08em] uppercase", muted)}>
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105",
              solid
                ? "bg-white/20 text-white"
                : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary",
            )}
          >
            <Icon className="size-3.75" />
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-2.5 space-y-2">
          <Skeleton className={cn("h-7 w-3/4", solid && "bg-primary-foreground/25")} />
          <Skeleton className={cn("h-3.5 w-1/2", solid && "bg-primary-foreground/25")} />
        </div>
      ) : (
        <>
          <p
            className={cn(
              "mt-2 text-2xl font-black tracking-tight tabular-nums sm:text-3xl",
              solid ? "text-primary-foreground" : VALUE_TONES[tone] || VALUE_TONES.neutral,
            )}
          >
            {value}
          </p>
          {(caption || hint) && (
            <p className={cn("mt-1.5 text-xs truncate", muted)}>
              {caption || hint}
            </p>
          )}
        </>
      )}
    </Comp>
  );
};

export default KpiCard;

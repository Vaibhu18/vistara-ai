import { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { cn } from "@/lib/utils";

/** Right-hand slide-over panel (Esc / overlay click to close, locks body scroll). */
export default function Drawer({ open, onClose, title, subtitle, children, width = "max-w-xl", footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 animate-in fade-in duration-150" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title} className={cn("absolute inset-y-0 right-0 flex w-full flex-col bg-background shadow-2xl animate-in slide-in-from-right duration-200", width)}>
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0"><h2 className="truncate text-lg font-semibold">{title}</h2>{subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}</div>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"><IoClose className="size-5" /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-border px-5 py-3">{footer}</footer>}
      </aside>
    </div>
  );
}

export function Section({ title, children, className }) {
  return (
    <section className={cn("space-y-2.5", className)}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

export function KeyValue({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
      {items.filter(Boolean).map(([k, v]) => (
        <div key={k} className="min-w-0"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-0.5 break-words font-medium">{v || "—"}</dd></div>
      ))}
    </dl>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IoLocationOutline,
  IoBusinessOutline,
  IoShieldCheckmark,
  IoMicOutline,
  IoArrowForward,
  IoHomeOutline,
  IoCardOutline,
} from "react-icons/io5";
import { Pill, formatInr } from "@/components/reusables";
import { useAssistant } from "@/components/voice/AssistantFlow";
import { Button } from "@/components/ui/button";

export default function PropertyCard({ property: p }) {
  const [broken, setBroken] = useState(false);
  const assistant = useAssistant();
  const configs = [...new Set((p.configurations || []).map((c) => c.type))];

  const handleTalkToAi = (e) => {
    e.preventDefault();
    e.stopPropagation();
    assistant?.open({ property: p, mode: "INBOUND" });
  };

  return (
    <div
      data-testid="property-card"
      className="card-elevated group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:border-primary/40"
    >
      {/* Image Thumbnail Container */}
      <Link to={`/properties/${p._id}`} className="relative aspect-[16/10] overflow-hidden bg-muted block">
        {p.images?.[0] && !broken ? (
          <img
            src={p.images[0]}
            alt={p.siteName}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-slate-100 text-muted-foreground">
            <IoBusinessOutline className="size-12 opacity-40" />
          </div>
        )}

        {/* Gradient vignette for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            <IoShieldCheckmark className="size-3 text-emerald-200" />
            <span>MahaRERA Verified</span>
          </span>

          {p.status === "SOLD_OUT" ? (
            <span className="rounded-full bg-red-600/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              Sold out
            </span>
          ) : p.availableUnits > 0 ? (
            <span className="rounded-full bg-slate-900/80 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium text-emerald-300 shadow-sm border border-emerald-500/20">
              {p.availableUnits} units available
            </span>
          ) : null}
        </div>

        {/* Bottom Image Overlay Details */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white pointer-events-none text-[11px]">
          {p.possessionDate ? (
            <span className="font-medium text-white/95 drop-shadow-sm">
              Possession: {p.possessionDate}
            </span>
          ) : (
            <span />
          )}

          {p.bankPartners?.[0] && (
            <span className="rounded-md bg-white/20 backdrop-blur-sm px-2 py-0.5 font-medium text-white">
              {p.bankPartners[0]} Approved
            </span>
          )}
        </div>
      </Link>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link to={`/properties/${p._id}`} className="block">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary line-clamp-1">
              {p.siteName}
            </h3>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <IoLocationOutline className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">
              {p.city}
              {p.district && p.district !== p.city ? `, ${p.district}` : ""}, Maharashtra
            </span>
          </p>
        </Link>

        {/* Configuration Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {configs.length > 0 ? (
            configs.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1 rounded-md bg-secondary/80 px-2 py-0.5 text-xs font-semibold text-secondary-foreground border border-border/40"
              >
                <IoHomeOutline className="size-3 text-muted-foreground" />
                {c}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">Residential Apartments</span>
          )}
        </div>

        {/* Price & Action Section */}
        <div className="mt-auto pt-4 border-t border-border/70">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Starting from</p>
              <p className="text-xl font-black tracking-tight text-foreground">
                {formatInr(p.startingPrice)}
              </p>
              {p.financeDetails?.emiStartingFrom && (
                <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                  <IoCardOutline className="size-3 text-emerald-600" />
                  <span>EMI from {p.financeDetails.emiStartingFrom}</span>
                </p>
              )}
            </div>

            {/* Quick AI Voice trigger button */}
            {p.status !== "SOLD_OUT" && (
              <button
                type="button"
                onClick={handleTalkToAi}
                title="Talk to Vistara AI assistant about this property"
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary hover:text-primary-foreground shadow-xs cursor-pointer active:scale-95"
              >
                <IoMicOutline className="size-4 animate-pulse" />
                <span>Ask AI</span>
              </button>
            )}
          </div>

          {/* View Details Link */}
          <Link
            to={`/properties/${p._id}`}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/40 py-2.5 text-xs font-semibold text-foreground transition-all hover:bg-primary hover:text-primary-foreground hover:border-primary shadow-2xs"
          >
            <span>View Full Details</span>
            <IoArrowForward className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-lg bg-muted" />
        <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-16 animate-pulse rounded-md bg-muted" />
          <div className="h-6 w-16 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="pt-4 border-t border-border flex justify-between items-center">
          <div className="h-6 w-24 animate-pulse rounded bg-muted" />
          <div className="h-8 w-20 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

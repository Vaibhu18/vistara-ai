import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IoLocationOutline,
  IoBusinessOutline,
  IoMicOutline,
  IoArrowForward,
  IoCardOutline,
} from "react-icons/io5";
import { formatInr } from "@/components/reusables";
import { useAssistant } from "@/components/voice/AssistantFlow";
import { cn } from "@/lib/utils";

// Helper to normalize configuration types for quick-scan pill badges
const formatConfigType = (type) => {
  if (!type) return "";
  const match = type.match(/^(\d+\.?\d*\s*(?:BHK|RK))/i);
  return match ? match[1].toUpperCase() : type;
};

// Helper to format bank partner into a clean, concise badge (e.g. "SBI Approved")
const formatBankName = (bank) => {
  if (!bank) return "";
  if (/State Bank|SBI/i.test(bank)) return "SBI Approved";
  if (/HDFC/i.test(bank)) return "HDFC Approved";
  if (/ICICI/i.test(bank)) return "ICICI Approved";
  if (/Kotak/i.test(bank)) return "Kotak Approved";
  if (/Axis/i.test(bank)) return "Axis Approved";
  if (/Standard Chartered|StanChart/i.test(bank)) return "StanChart Approved";
  if (/HSBC/i.test(bank)) return "HSBC Approved";
  if (/Bank of Baroda|BOB/i.test(bank)) return "BOB Approved";
  if (/Punjab National|PNB/i.test(bank)) return "PNB Approved";
  const clean = bank.replace(/(Private Banking|Banking|Bank|Wealth|\(SBI\))/gi, "").trim();
  const short = clean.split(" ")[0] || clean;
  return `${short} Approved`;
};

export default function PropertyCard({ property: p, horizontal = false, className }) {
  const [broken, setBroken] = useState(false);
  const assistant = useAssistant();

  const rawConfigs = (p.configurations || []).map((c) => c.type).filter(Boolean);
  const configs = [...new Set(rawConfigs.map(formatConfigType))];

  const handleTalkToAi = (e) => {
    e.preventDefault();
    e.stopPropagation();
    assistant?.open({ property: p, mode: "INBOUND" });
  };

  const firstImage = p.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80";

  if (horizontal) {
    return (
      <div
        data-testid="property-card-horizontal"
        className={cn(
          "group relative flex flex-col md:flex-row overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card shadow-xs transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-700",
          className
        )}
      >
        {/* Left Image Thumbnail */}
        <Link to={`/properties/${p._id}`} className="relative md:w-72 shrink-0 aspect-[16/10] md:aspect-auto overflow-hidden bg-slate-100 dark:bg-slate-800 block">
          {!broken ? (
            <img
              src={firstImage}
              alt={p.siteName}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setBroken(true)}
              className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-muted text-muted-foreground">
              <IoBusinessOutline className="size-10 opacity-40" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
        </Link>

        {/* Content Body */}
        <div className="flex flex-1 flex-col p-5 justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link to={`/properties/${p._id}`}>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                    {p.siteName}
                  </h3>
                </Link>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <IoLocationOutline className="size-3.5 text-slate-400 shrink-0" />
                  <span>{[p.address, p.city, "Maharashtra"].filter(Boolean).join(", ")}</span>
                </p>
              </div>
            </div>

            {p.tagline && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 italic">
                "{p.tagline}"
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-1.5">
              {configs.slice(0, 4).map((c) => (
                <span
                  key={c}
                  className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {c}
                </span>
              ))}
              {configs.length > 4 && (
                <span className="rounded-lg bg-slate-100/60 dark:bg-slate-800/50 px-2 py-1 text-xs font-medium text-slate-400">
                  +{configs.length - 4} more
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
                Starting from
              </span>
              <p className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                {formatInr(p.startingPrice)}
              </p>
              {p.financeDetails?.emiStartingFrom && (
                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                  <IoCardOutline className="size-3" />
                  <span>EMI: {p.financeDetails.emiStartingFrom}</span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {p.status !== "SOLD_OUT" && (
                <button
                  type="button"
                  onClick={handleTalkToAi}
                  title="Talk with Vistara AI Voice Assistant about this property in Marathi or English"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 transition-all cursor-pointer shadow-2xs active:scale-98"
                >
                  <IoMicOutline className="size-3.5 text-slate-700 dark:text-slate-300" />
                  <span>Quick Call</span>
                </button>
              )}
              <Link
                to={`/properties/${p._id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-xs active:scale-98"
              >
                <span>View Details</span>
                <IoArrowForward className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const displayedConfigs = configs.slice(0, 3);
  const remainingConfigsCount = configs.length - displayedConfigs.length;

  return (
    <div
      data-testid="property-card"
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card shadow-xs transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-slate-300 dark:hover:border-slate-700",
        className
      )}
    >
      {/* Image Thumbnail Container */}
      <Link to={`/properties/${p._id}`} className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800 block">
        {!broken ? (
          <img
            src={firstImage}
            alt={p.siteName}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-muted text-muted-foreground">
            <IoBusinessOutline className="size-12 opacity-30" />
          </div>
        )}

        {/* Elegant Vignette Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Units / Sold Out Badge */}
        {(p.status === "SOLD_OUT" || p.availableUnits > 0) && (
          <div className="absolute bottom-2.5 right-3 flex items-center text-white pointer-events-none text-[11px]">
            {p.status === "SOLD_OUT" ? (
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                Sold out
              </span>
            ) : p.availableUnits > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span>{p.availableUnits} units left</span>
              </span>
            ) : null}
          </div>
        )}
      </Link>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-5">
        <Link to={`/properties/${p._id}`} className="block">
          <h3 className="text-lg font-bold leading-snug tracking-tight text-slate-900 dark:text-white transition-colors group-hover:text-primary line-clamp-1">
            {p.siteName}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <IoLocationOutline className="size-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
            <span className="truncate">
              {p.city ? `${p.city}, Maharashtra` : [p.address, "Maharashtra"].filter(Boolean).join(", ")}
            </span>
          </p>
        </Link>

        {/* Configuration Pills: Modern & Clean */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 min-h-[26px]">
          {displayedConfigs.length > 0 ? (
            <>
              {displayedConfigs.map((c) => (
                <span
                  key={c}
                  className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {c}
                </span>
              ))}
              {remainingConfigsCount > 0 && (
                <span className="rounded-lg bg-slate-100/60 dark:bg-slate-800/50 px-2 py-1 text-xs font-medium text-slate-400">
                  +{remainingConfigsCount} more
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-slate-400">Verified Residential Project</span>
          )}
        </div>

        {/* Price & Action Section */}
        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-end justify-between gap-2">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
                Starting from
              </span>
              <p className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                {formatInr(p.startingPrice)}
              </p>
            </div>
            {p.financeDetails?.emiStartingFrom && (
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 block mb-0.5">
                  {p.bankPartners?.[0] ? formatBankName(p.bankPartners[0]) : "Est. EMI"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                  <IoCardOutline className="size-3" />
                  <span>{p.financeDetails.emiStartingFrom}</span>
                </span>
              </div>
            )}
          </div>

          {/* Action Row: Harmonious & Premium */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            {p.status !== "SOLD_OUT" ? (
              <button
                type="button"
                onClick={handleTalkToAi}
                title="Talk with Vistara AI Voice Assistant about this property in Marathi or English"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 transition-all duration-200 active:scale-98 cursor-pointer shadow-2xs"
              >
                <IoMicOutline className="size-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                <span className="truncate">Quick Call</span>
              </button>
            ) : (
              <button
                disabled
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-xs font-medium text-slate-400 opacity-60 cursor-not-allowed"
              >
                Sold Out
              </button>
            )}

            <Link
              to={`/properties/${p._id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-3 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all duration-200 active:scale-98 shadow-xs"
            >
              <span>View Details</span>
              <IoArrowForward className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PropertyCardSkeleton({ horizontal = false }) {
  if (horizontal) {
    return (
      <div className="flex flex-col md:flex-row overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card shadow-xs">
        <div className="md:w-72 aspect-[16/10] md:aspect-auto animate-pulse bg-slate-100 dark:bg-slate-800 shrink-0" />
        <div className="flex-1 p-5 space-y-3">
          <div className="h-5 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="h-3.5 w-1/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          <div className="flex gap-2 pt-2">
            <div className="h-6 w-16 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-6 w-16 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div className="h-6 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="flex gap-2">
              <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card shadow-xs">
      <div className="aspect-[16/10] animate-pulse bg-slate-100 dark:bg-slate-800" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-16 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
          <div className="h-6 w-16 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-3">
            <div className="h-6 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-5 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="h-9 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-9 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { useSearchParams } from "react-router-dom";
import {
  IoSearch,
  IoBusinessOutline,
  IoClose,
  IoShieldCheckmarkOutline,
  IoRefreshOutline,
  IoLocationOutline,
  IoHomeOutline,
  IoFilterOutline,
  IoGridOutline,
  IoListOutline,
  IoCalendarOutline,
  IoCheckmark,
} from "react-icons/io5";
import PropertyCard, { PropertyCardSkeleton } from "@/components/reusables/PropertyCard";
import { EmptyState, ErrorState, Pagination } from "@/components/reusables";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/useDebounce";
import { propertyService } from "@/services/property.service";

const PRICES = [
  { value: "", label: "Any Budget" },
  { value: "3500000", label: "Up to ₹35 Lakh" },
  { value: "5000000", label: "Up to ₹50 Lakh" },
  { value: "8000000", label: "Up to ₹80 Lakh" },
  { value: "12000000", label: "Up to ₹1.2 Crore" },
  { value: "25000000", label: "Up to ₹2.5 Crore" },
];

const CONFIG_OPTIONS = ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK"];
const QUICK_CITIES = ["All Locations", "Pune", "Mumbai", "Baramati", "Nashik", "Thane"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest Listings" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "units", label: "Units Available" },
];

export default function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const [searchText, setSearchText] = useState(() => params.get("search") || "");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const debounced = useDebounce(searchText);

  const page = Number(params.get("page") || 1);
  const configuration = params.get("configuration") || "";
  const maxPrice = params.get("maxPrice") || "";
  const sort = params.get("sort") || "newest";

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setParams(next, { replace: true });
  };

  const search = debounced.trim();
  const { data, error: err, loading, reload } = useAsync(
    () =>
      propertyService
        .getProperties({
          status: "ACTIVE",
          page,
          limit: 9,
          search: search || undefined,
          configuration: configuration || undefined,
          maxPrice: maxPrice || undefined,
          sort,
        })
        .then((r) => r.data.data),
    [page, search, configuration, maxPrice, sort],
  );

  const error = err && !data ? "We couldn't load properties right now." : null;

  const clearAll = () => {
    setSearchText("");
    setParams({}, { replace: true });
  };

  const activeFilterCount = [
    Boolean(search),
    Boolean(configuration),
    Boolean(maxPrice),
    sort !== "newest",
  ].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Banner / Breadcrumb & Title */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-border pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
            <IoShieldCheckmarkOutline className="size-3.5" /> 100% MahaRERA Verified Inventory
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Explore Properties
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Handpicked residential developments in Maharashtra with approved bank loans and bilingual voice assistance.
          </p>
        </div>

        {data && (
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Showing <span className="text-foreground font-bold">{data.totalCount || 0}</span> Verified Projects
          </p>
        )}
      </div>

      {/* Quick City Filters Bar */}
      <div className="mt-6 flex items-center justify-between gap-3 overflow-x-auto pb-2 border-b border-border/60">
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-muted-foreground font-semibold flex items-center gap-1 mr-1 shrink-0">
            <IoLocationOutline className="size-3.5 text-accent" /> Locations:
          </span>
          {QUICK_CITIES.map((c) => {
            const active = (c === "All Locations" && !search) || search.toLowerCase() === c.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  const val = c === "All Locations" ? "" : c;
                  setSearchText(val);
                  update({ search: val });
                }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* View Toggle */}
        <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg p-0.5 bg-secondary/50 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
              viewMode === "grid" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <IoGridOutline className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
              viewMode === "list" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <IoListOutline className="size-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Desktop Left Sidebar + Right Results */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr] items-start">
        {/* ===================== DESKTOP FILTER SIDEBAR ===================== */}
        <aside className="hidden lg:block space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sticky top-24">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <IoFilterOutline className="size-4 text-accent" />
              <h3 className="text-sm font-bold text-foreground">Filters</h3>
              {activeFilterCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Search by Name */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">Search Project / Locality</label>
            <div className="relative">
              <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="e.g. Baner or Residency"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:border-accent focus:outline-none"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <IoClose className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Configuration Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">Flat Configuration</label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => update({ configuration: "" })}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer border ${
                  !configuration
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary text-secondary-foreground border-border hover:bg-muted"
                }`}
              >
                All
              </button>
              {CONFIG_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => update({ configuration: configuration === c ? "" : c })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer border ${
                    configuration === c
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground border-border hover:bg-muted"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">Maximum Budget</label>
            <select
              value={maxPrice}
              onChange={(e) => update({ maxPrice: e.target.value })}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground focus:border-accent focus:outline-none cursor-pointer"
            >
              {PRICES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-foreground">Sort Results By</label>
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground focus:border-accent focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Trust Assurances */}
          <div className="rounded-xl border border-border bg-secondary/50 p-3.5 space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5 text-foreground font-semibold text-[11px]">
              <IoShieldCheckmarkOutline className="size-4 text-emerald-600" />
              <span>Direct Builder Pricing</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Zero brokerage fee. All flat sizes and prices are verified against official MahaRERA submissions.
            </p>
          </div>
        </aside>

        {/* ===================== RIGHT RESULTS CONTENT ===================== */}
        <div className="space-y-6">
          {/* Top Controls on Mobile */}
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFilterOpen(true)}
              className="rounded-xl text-xs font-semibold gap-2 border-border"
            >
              <IoFilterOutline className="size-4 text-accent" />
              <span>Filter Properties</span>
              {activeFilterCount > 0 && (
                <span className="flex size-4.5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
              aria-label="Sort"
              className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Error State */}
          {error && <ErrorState message={error} onRetry={reload} />}

          {/* Loading Skeletons */}
          {loading && !data && (
            <div className={viewMode === "grid" ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <PropertyCardSkeleton key={i} horizontal={viewMode === "list"} />
              ))}
            </div>
          )}

          {/* Empty State */}
          {data && data.properties?.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-4 bg-card">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <IoHomeOutline className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">No matching properties found</h3>
                <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
                  Try adjusting your locality, price bracket, or flat configuration to see more verified residential projects.
                </p>
              </div>
              <Button onClick={clearAll} variant="outline" className="rounded-xl text-xs font-semibold">
                Clear all filters
              </Button>
            </div>
          )}

          {/* Properties Grid / List */}
          {data && data.properties?.length > 0 && (
            <div className={viewMode === "grid" ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
              {data.properties.map((p) => (
                <PropertyCard key={p._id} property={p} horizontal={viewMode === "list"} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="pt-6">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onPageChange={(p) => update({ page: p })}
              />
            </div>
          )}
        </div>
      </div>

      {/* ===================== MOBILE FILTERS DIALOG ===================== */}
      <Dialog open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md rounded-2xl p-6">
          <DialogHeader className="text-left border-b border-border pb-3">
            <DialogTitle className="text-base font-bold">Filter Properties</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Project Name or Locality</label>
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="e.g. Pune or Baner"
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Flat Configuration</label>
              <div className="flex flex-wrap gap-1.5">
                {["All", ...CONFIG_OPTIONS].map((c) => {
                  const val = c === "All" ? "" : c;
                  const isSel = configuration === val;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => update({ configuration: val })}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                        isSel ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Maximum Budget</label>
              <select
                value={maxPrice}
                onChange={(e) => update({ maxPrice: e.target.value })}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs"
              >
                {PRICES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex gap-2">
              <Button
                variant="outline"
                onClick={clearAll}
                className="flex-1 rounded-xl text-xs font-semibold"
              >
                Reset
              </Button>
              <Button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 rounded-xl text-xs font-bold bg-primary text-primary-foreground"
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

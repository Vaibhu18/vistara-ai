import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { useSearchParams } from "react-router-dom";
import {
  IoSearch,
  IoBusinessOutline,
  IoClose,
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoRefreshOutline,
  IoLocationOutline,
  IoHomeOutline,
} from "react-icons/io5";
import PropertyCard, { PropertyCardSkeleton } from "@/components/reusables/PropertyCard";
import { EmptyState, ErrorState, Pagination } from "@/components/reusables";
import { FilterSelect } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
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
const QUICK_CITIES = ["All Cities", "Baramati", "Pune", "Mumbai", "Thane", "Nashik"];

export default function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const [searchText, setSearchText] = useState(() => params.get("search") || "");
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

  const hasActiveFilters = Boolean(search || configuration || maxPrice || (sort && sort !== "newest"));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <IoShieldCheckmarkOutline className="size-3.5" /> MahaRERA Verified Inventory
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Explore Properties
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Direct builder residential projects with live pricing, bank approvals, and bilingual AI voice assistance.
          </p>
        </div>

        {data && (
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Showing <span className="text-foreground font-bold">{data.totalCount || 0}</span> Verified Properties
          </p>
        )}
      </div>

      {/* Modern Filter Console */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-4">
        {/* Quick City Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-border/60 text-xs">
          <span className="text-muted-foreground font-semibold flex items-center gap-1 mr-1">
            <IoLocationOutline className="size-3.5 text-primary" /> Cities:
          </span>
          {QUICK_CITIES.map((c) => {
            const active = (c === "All Cities" && !search) || search.toLowerCase() === c.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  const val = c === "All Cities" ? "" : c;
                  setSearchText(val);
                  update({ search: val });
                }}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Inputs Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Keyword / Locality search */}
          <div className="relative">
            <IoSearch className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                const next = new URLSearchParams(params);
                if (e.target.value.trim()) next.set("search", e.target.value.trim());
                else next.delete("search");
                next.delete("page");
                setParams(next, { replace: true });
              }}
              placeholder="Search by project or locality"
              aria-label="Search properties"
              className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-8 text-sm placeholder:text-muted-foreground shadow-2xs focus-visible:ring-2 focus-visible:ring-primary/40 focus:outline-none"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  const next = new URLSearchParams(params);
                  next.delete("search");
                  setParams(next, { replace: true });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <IoClose className="size-4" />
              </button>
            )}
          </div>

          {/* Configuration filter */}
          <FilterSelect
            aria-label="Flat Configuration"
            value={configuration}
            onChange={(e) => update({ configuration: e.target.value })}
            className="h-11 rounded-xl text-sm"
            options={[{ value: "", label: "All Configurations" }, ...CONFIG_OPTIONS]}
          />

          {/* Budget filter */}
          <FilterSelect
            aria-label="Budget Range"
            value={maxPrice}
            onChange={(e) => update({ maxPrice: e.target.value })}
            className="h-11 rounded-xl text-sm"
            options={PRICES}
          />

          {/* Sort selector */}
          <FilterSelect
            aria-label="Sort Order"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "newest" ? "" : e.target.value })}
            className="h-11 rounded-xl text-sm"
            options={[
              { value: "newest", label: "Newest Launches First" },
              { value: "price_asc", label: "Price: Low to High" },
              { value: "price_desc", label: "Price: High to Low" },
            ]}
          />
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
            <span className="text-xs font-semibold text-muted-foreground">Active Filters:</span>

            {search && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                Location: "{search}"
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    update({ search: "" });
                  }}
                  className="hover:text-foreground ml-0.5 cursor-pointer"
                >
                  <IoClose className="size-3" />
                </button>
              </span>
            )}

            {configuration && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                Config: {configuration}
                <button type="button" onClick={() => update({ configuration: "" })} className="hover:text-foreground ml-0.5 cursor-pointer">
                  <IoClose className="size-3" />
                </button>
              </span>
            )}

            {maxPrice && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                {PRICES.find((p) => p.value === maxPrice)?.label || maxPrice}
                <button type="button" onClick={() => update({ maxPrice: "" })} className="hover:text-foreground ml-0.5 cursor-pointer">
                  <IoClose className="size-3" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={clearAll}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline cursor-pointer"
            >
              <IoRefreshOutline className="size-3.5" />
              <span>Reset all</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Content */}
      <div className="mt-8">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : data.properties.length === 0 ? (
          <EmptyState
            icon={IoBusinessOutline}
            title="No properties match your criteria"
            description="Try adjusting your budget or configuration filters to see more results."
            action={
              <Button variant="outline" className="rounded-xl mt-2 cursor-pointer" onClick={clearAll}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.properties.map((p) => (
                <PropertyCard key={p._id} property={p} />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-10">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                totalCount={data.totalCount}
                label="properties"
                onPage={(p) => update({ page: String(p) })}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

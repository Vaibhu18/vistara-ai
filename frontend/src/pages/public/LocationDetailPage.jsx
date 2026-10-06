import { useParams, Link } from "react-router-dom";
import { useAsync } from "@/hooks/useAsync";
import {
  IoLocationOutline,
  IoArrowForward,
  IoShieldCheckmarkOutline,
  IoTrainOutline,
  IoChevronForward,
  IoHomeOutline,
} from "react-icons/io5";
import { LOCATIONS_DATA } from "./LocationsPage";
import PropertyCard, { PropertyCardSkeleton } from "@/components/reusables/PropertyCard";
import { propertyService } from "@/services/property.service";
import { Button } from "@/components/ui/button";

export default function LocationDetailPage() {
  const { slug } = useParams();
  const location = LOCATIONS_DATA.find((l) => l.slug.toLowerCase() === slug?.toLowerCase()) || LOCATIONS_DATA[0];

  const { data: properties, loading } = useAsync(
    () =>
      propertyService
        .getProperties({
          status: "ACTIVE",
          search: location.name,
          limit: 6,
        })
        .then((r) => r.data.data.properties || []),
    [location.name]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <IoChevronForward className="size-3" />
        <Link to="/locations" className="hover:text-foreground">Locations</Link>
        <IoChevronForward className="size-3" />
        <span className="text-foreground truncate">{location.name}</span>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="aspect-[21/9] sm:aspect-[24/9] w-full bg-muted relative overflow-hidden">
          <img src={location.image} alt={location.name} className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              <IoShieldCheckmarkOutline className="size-3.5" /> MahaRERA Hub
            </span>
            <h1 className="mt-2 text-3xl sm:text-5xl font-black tracking-tight text-white">
              {location.name}, {location.state}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-200">{location.tagline}</p>
          </div>
        </div>

        {/* Quick Facts Grid */}
        <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-4 border-t border-border bg-card text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Average Price</span>
            <p className="text-sm font-bold text-foreground mt-0.5">{location.avgPrice}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Active Projects</span>
            <p className="text-sm font-bold text-foreground mt-0.5">{location.activeProjects} Developments</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Top Micro-Markets</span>
            <p className="text-sm font-semibold text-foreground mt-0.5 truncate">{location.topLocalities.slice(0, 3).join(", ")}</p>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Rental Yield</span>
            <p className="text-sm font-bold text-emerald-600 mt-0.5">3.8% – 4.5% p.a.</p>
          </div>
        </div>
      </div>

      {/* Narrative & Infrastructure */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-xl font-bold tracking-tight text-foreground">Overview &amp; Demographics</h2>
          <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
            {location.description}
          </p>
          <div className="pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">Top Localities to Invest:</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {location.topLocalities.map((loc) => (
                <span
                  key={loc}
                  className="rounded-lg bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground border border-border/60"
                >
                  {loc}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-xl font-bold tracking-tight text-foreground">Connectivity &amp; Transit</h2>
          <ul className="space-y-2.5 text-xs text-muted-foreground">
            {location.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <IoTrainOutline className="size-4 text-accent shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Available Projects in this City */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Verified Projects in {location.name}
            </h2>
            <p className="text-xs text-muted-foreground">Direct builder quotes with zero brokerage</p>
          </div>
          <Link
            to={`/properties?search=${encodeURIComponent(location.name)}`}
            className="text-xs font-bold text-accent hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <IoArrowForward className="size-3" />
          </Link>
        </div>

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        )}

        {properties && properties.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        )}

        {properties && properties.length === 0 && !loading && (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-xs text-muted-foreground bg-card">
            No projects currently active under {location.name}. Check back soon as new launches are added weekly.
          </div>
        )}
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { LOCATIONS_DATA } from "@/config/locations";
import {
  IoLocationOutline,
  IoArrowForward,
  IoShieldCheckmarkOutline,
  IoTrendingUpOutline,
  IoBusinessOutline,
  IoTrainOutline,
} from "react-icons/io5";


export default function LocationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
          <IoLocationOutline className="size-3.5" /> Regional Market Insights
        </div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Prime Property Locations in Maharashtra
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl">
          Explore key micro-markets, capital price indicators, infrastructure connectivity, and active residential projects across western Maharashtra.
        </p>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {LOCATIONS_DATA.map((loc) => (
          <div
            key={loc.slug}
            className="card-elevated group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-accent/50"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
              <img
                src={loc.image}
                alt={loc.name}
                className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="rounded-md bg-accent/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {loc.activeProjects} Verified Projects
                </span>
                <h3 className="mt-1.5 text-2xl font-black tracking-tight text-white">{loc.name}</h3>
                <p className="text-xs text-slate-300 line-clamp-1">{loc.tagline}</p>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
              <p className="text-xs leading-relaxed text-muted-foreground">{loc.description}</p>

              <div className="grid grid-cols-2 gap-3 border-y border-border py-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Average Price</span>
                  <p className="font-bold text-foreground mt-0.5">{loc.avgPrice}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Key Hubs</span>
                  <p className="font-semibold text-foreground mt-0.5 truncate">{loc.topLocalities.slice(0, 3).join(", ")}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Infrastructure Highlights:</span>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {loc.highlights.slice(0, 2).map((h) => (
                    <li key={h} className="flex items-center gap-1.5">
                      <IoTrainOutline className="size-3.5 text-accent shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <Link
                  to={`/locations/${loc.slug}`}
                  className="flex-1 text-center rounded-xl border border-border bg-secondary py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Locality Overview
                </Link>
                <Link
                  to={`/properties?search=${encodeURIComponent(loc.name)}`}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-2xs"
                >
                  <span>Explore Properties</span>
                  <IoArrowForward className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

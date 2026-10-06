import { Link } from "react-router-dom";
import {
  IoLocationOutline,
  IoArrowForward,
  IoShieldCheckmarkOutline,
  IoTrendingUpOutline,
  IoBusinessOutline,
  IoTrainOutline,
} from "react-icons/io5";

export const LOCATIONS_DATA = [
  {
    slug: "pune",
    name: "Pune",
    state: "Maharashtra",
    tagline: "Oxford of the East & IT Engine of Western India",
    description: "Pune is one of India's most sought-after residential destinations, combining a flourishing tech corridor (Hinjawadi, Kharadi, Baner), premium educational institutions, pleasant weather, and rapid infrastructure expansion via the Pune Metro network.",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1000&q=80",
    activeProjects: 4,
    avgPrice: "₹7,500 – ₹12,000 / sq.ft",
    topLocalities: ["Baner", "Kharadi", "Hinjawadi", "Kothrud", "Bopodi"],
    highlights: [
      "Hinjawadi & Kharadi IT / Tech Parks",
      "Pune Metro Line 1 & Line 3 Connectivity",
      "Direct Mumbai-Pune Expressway Access",
      "Top Healthcare & University Clusters",
    ],
  },
  {
    slug: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    tagline: "Financial Capital & Luxury Skyline",
    description: "Mumbai represents high-value property appreciation and timeless prestige. From the vibrant central suburbs of Mulund and Thane to eastern express corridors, home buyers enjoy premier lifestyle infrastructure and metro networks.",
    image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1000&q=80",
    activeProjects: 2,
    avgPrice: "₹18,000 – ₹32,000 / sq.ft",
    topLocalities: ["Mulund West", "Thane West", "Bandra-Kurla Complex", "Powai"],
    highlights: [
      "Goregaon-Mulund Link Road (GMLR)",
      "Mumbai Metro Line 4 & Monorail",
      "Commercial Headquarters & BFSI Hubs",
      "Panoramic Yeoor Hills Backdrop",
    ],
  },
  {
    slug: "baramati",
    name: "Baramati",
    state: "Maharashtra",
    tagline: "Agri-Industrial & Educational Smart Hub",
    description: "Baramati is an emerging residential and industrial growth engine in Pune district. Boasting broad bypass roads, modern MIDC tech manufacturing corridors, Vidyanagari institutions, and high rental yield for modern gated communities.",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1000&q=80",
    activeProjects: 2,
    avgPrice: "₹3,500 – ₹5,000 / sq.ft",
    topLocalities: ["MIDC Bypass", "Vidyanagari", "Bhigwan Road", "Patas Road"],
    highlights: [
      "Rapidly Expanding MIDC Industrial Zone",
      "Vidyanagari Educational Mega Campus",
      "Clear Title & High Capital Appreciation",
      "Eco-Friendly Clean City Masterplan",
    ],
  },
  {
    slug: "nashik",
    name: "Nashik",
    state: "Maharashtra",
    tagline: "Wine Capital & Green Living Sanctuary",
    description: "Nestled along the Godavari river, Nashik offers tranquil suburban family living, clean air, developing IT centers, and swift 3-hour expressway connectivity to Mumbai and Pune.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&q=80",
    activeProjects: 1,
    avgPrice: "₹4,200 – ₹6,800 / sq.ft",
    topLocalities: ["Gangapur Road", "Indira Nagar", "Govind Nagar", "Pathardi"],
    highlights: [
      "Samruddhi Mahamarg Highway Corridor",
      "Pleasant Micro-Climate & Scenic Vineyards",
      "Emerging Automotive & Aviation Industrial Parks",
      "Affordable Premium Gated Communities",
    ],
  },
];

export default function LocationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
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

      {/* Locations Grid */}
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {LOCATIONS_DATA.map((loc) => (
          <div
            key={loc.slug}
            className="card-elevated group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-accent/50"
          >
            {/* Header Image */}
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

            {/* Content Details */}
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

              {/* Infrastructure Highlights */}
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

              {/* Action Buttons */}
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

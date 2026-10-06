import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IoBusinessOutline,
  IoShieldCheckmarkOutline,
  IoLocationOutline,
  IoArrowForward,
  IoCheckmarkCircle,
  IoSearch,
  IoRibbonOutline,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import PartnerModal from "@/components/modals/PartnerModal";

const DEVELOPERS = [
  {
    name: "Godrej Properties",
    est: "1990",
    hq: "Mumbai, Maharashtra",
    projectsCount: "1 Active in Pune",
    speciality: "Sustainable & Green Residential Townships",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80",
    projects: ["Godrej Sky Greens (Kharadi)"],
    reraVerified: true,
  },
  {
    name: "Lodha Group",
    est: "1980",
    hq: "Mumbai, Maharashtra",
    projectsCount: "1 Active in Mumbai",
    speciality: "Iconic Luxury High-Rise Developments",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80",
    projects: ["Lodha Bellanza (Mulund)"],
    reraVerified: true,
  },
  {
    name: "Kohinoor Group",
    est: "1983",
    hq: "Pune, Maharashtra",
    projectsCount: "1 Active in Pune",
    speciality: "Sada Sukhi Raho - Premium Urban Living",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80",
    projects: ["Kohinoor Presidentia (Bopodi)"],
    reraVerified: true,
  },
  {
    name: "Vistara Realty Partners",
    est: "2015",
    hq: "Pune & Baramati, Maharashtra",
    projectsCount: "3 Active Projects",
    speciality: "Eco-Luxury Living & Tech-Integrated Communities",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80",
    projects: ["Green Valley Residency", "Vistara Prime Towers", "Sahyadri Heights"],
    reraVerified: true,
  },
  {
    name: "Shapoorji Pallonji Real Estate",
    est: "1865",
    hq: "Mumbai, Maharashtra",
    projectsCount: "1 Active in Pune",
    speciality: "Engineering Excellence & Master Townships",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80",
    projects: ["Joyville (Hinjawadi)"],
    reraVerified: true,
  },
  {
    name: "Kalpataru Group",
    est: "1969",
    hq: "Mumbai, Maharashtra",
    projectsCount: "1 Active in Pune",
    speciality: "Architectural Grandeur & Signature Landscapes",
    image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=600&q=80",
    projects: ["Kalpataru Jade Residences (Baner)"],
    reraVerified: true,
  },
  {
    name: "VTP Realty",
    est: "2011",
    hq: "Pune, Maharashtra",
    projectsCount: "1 Active in Pune",
    speciality: "Integrated Lifestyle Megacities",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80",
    projects: ["VTP Pegasus (Kharadi)"],
    reraVerified: true,
  },
  {
    name: "Nyati Group",
    est: "1996",
    hq: "Pune, Maharashtra",
    projectsCount: "1 Active in Pune",
    speciality: "Contemporary Engineering & Riverside High-Rise",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80",
    projects: ["Nyati Elysia (Kharadi)"],
    reraVerified: true,
  },
];

export default function DevelopersPage() {
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = DEVELOPERS.filter((d) =>
    d.name.toLowerCase().includes(query.toLowerCase()) ||
    d.speciality.toLowerCase().includes(query.toLowerCase()) ||
    d.hq.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-border pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
            <IoShieldCheckmarkOutline className="size-3.5" /> Verified Builder Network
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Featured Developers &amp; Partners
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Partnering directly with leading real estate developers in Maharashtra with verified MahaRERA track records.
          </p>
        </div>

        <Button
          onClick={() => setPartnerOpen(true)}
          className="rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
        >
          Partner with Vistara
        </Button>
      </div>

      {/* Search Input */}
      <div className="mt-6 max-w-md">
        <div className="relative">
          <IoSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search developer name, city, or specialty…"
            className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Developers Grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((d) => (
          <div
            key={d.name}
            className="card-elevated flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-accent/50"
          >
            <div className="aspect-[16/9] overflow-hidden bg-muted relative">
              <img src={d.image} alt={d.name} className="size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">{d.name}</h3>
                  <p className="text-[11px] text-slate-300 flex items-center gap-1">
                    <IoLocationOutline className="size-3 text-accent" />
                    <span>{d.hq}</span>
                  </p>
                </div>
                {d.reraVerified && (
                  <span className="rounded-full bg-emerald-500/20 backdrop-blur-md px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
                    RERA Verified
                  </span>
                )}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Specialty</span>
                <p className="mt-0.5 text-xs font-semibold text-foreground">{d.speciality}</p>

                <div className="mt-3 pt-3 border-t border-border space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Active Projects:</span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {d.projects.map((proj) => (
                      <span
                        key={proj}
                        className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground border border-border/50"
                      >
                        {proj}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to={`/properties?search=${encodeURIComponent(d.name.split(" ")[0])}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/50 py-2.5 text-xs font-semibold text-foreground hover:bg-primary hover:text-white transition-all"
                >
                  <span>View Projects</span>
                  <IoArrowForward className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground bg-card">
          No developers found matching your search.
        </div>
      )}

      {/* Developer CTA Box */}
      <section className="mt-16 rounded-3xl border border-border bg-gradient-to-br from-card via-secondary/30 to-card p-8 sm:p-12 shadow-sm text-center max-w-4xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
          <IoBusinessOutline className="size-4" /> For Real Estate Developers
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Showcase Your RERA Inventory on Vistara AI
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Provide your prospective home buyers with 24/7 bilingual Marathi voice assistance, instant floor plan delivery, and pre-screened site visit passes.
        </p>
        <div className="pt-2">
          <Button
            onClick={() => setPartnerOpen(true)}
            className="rounded-xl px-7 h-11 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Apply for Builder Listing
          </Button>
        </div>
      </section>

      <PartnerModal open={partnerOpen} onOpenChange={setPartnerOpen} />
    </div>
  );
}

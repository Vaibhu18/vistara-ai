import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IoSearch,
  IoShieldCheckmarkOutline,
  IoArrowForward,
  IoLocationOutline,
  IoBusinessOutline,
  IoHomeOutline,
  IoKeyOutline,
  IoRibbonOutline,
  IoCashOutline,
  IoCalendarOutline,
  IoDocumentTextOutline,
  IoCheckmarkCircle,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import PropertyCard, { PropertyCardSkeleton } from "@/components/reusables/PropertyCard";
import EmiCalculator from "@/components/home/EmiCalculator";
import PartnerModal from "@/components/modals/PartnerModal";
import { propertyService } from "@/services/property.service";

const BUDGET_OPTIONS = [
  { value: "", label: "Any budget" },
  { value: "3500000", label: "Up to ₹35 Lakh" },
  { value: "5000000", label: "Up to ₹50 Lakh" },
  { value: "8000000", label: "Up to ₹80 Lakh" },
  { value: "12000000", label: "Up to ₹1.2 Crore" },
  { value: "25000000", label: "Up to ₹2.5 Crore" },
];

const FLAT_TYPES = ["1 BHK", "2 BHK", "3 BHK", "4 BHK"];

const CITIES = [
  { name: "Pune", sub: "Baner, Kharadi, Kothrud, Hinjawadi", image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80" },
  { name: "Mumbai", sub: "Mulund, Thane, Western Suburbs", image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=800&q=80" },
  { name: "Baramati", sub: "MIDC Bypass, Vidyanagari", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80" },
  { name: "Nashik", sub: "Gangapur Road, Indira Nagar", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80" },
];

const PROPERTY_CATEGORIES = [
  { title: "High-rise apartments", desc: "Modern towers with clubhouse, gym and landscaped podiums.", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80", tag: "Popular" },
  { title: "Gated townships", desc: "Integrated communities with gardens, schools and sports facilities.", image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80", tag: "Family choice" },
  { title: "Ready-to-move homes", desc: "Completed apartments with occupancy certificate in established areas.", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80", tag: "Immediate possession" },
  { title: "Villas & penthouses", desc: "Spacious homes with private terraces and premium finishes.", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80", tag: "Premium" },
];

const WHY_US = [
  { icon: IoShieldCheckmarkOutline, title: "Verified listings", desc: "Pricing, configurations and possession dates come straight from the builder's records — no broker guesswork." },
  { icon: IoCashOutline, title: "Transparent pricing", desc: "See starting prices, carpet areas and available units for every flat type before you enquire." },
  { icon: IoDocumentTextOutline, title: "Home-loan support", desc: "Projects are tied up with leading banks, with EMI and down-payment details shown up front." },
  { icon: IoCalendarOutline, title: "Guided site visits", desc: "Book a visit and meet the builder's sales team on site, at a time that suits you." },
];

const STEPS = [
  { step: "01", title: "Search", desc: "Filter verified projects by city, budget and flat type." },
  { step: "02", title: "Compare", desc: "Check configurations, amenities, price and possession side by side." },
  { step: "03", title: "Enquire", desc: "Share your requirement once — the builder's team gets back to you." },
  { step: "04", title: "Visit & book", desc: "Walk through the site, finalise your flat and plan the loan." },
];

function SectionHeading({ icon: Icon, eyebrow, title, desc, center = false, action }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${center ? "mx-auto max-w-2xl text-center sm:flex-col sm:items-center" : ""}`}>
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-accent uppercase">
          {Icon && <Icon className="size-3.5" />} {eyebrow}
        </span>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h2>
        {desc && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [flatType, setFlatType] = useState("");
  const [budget, setBudget] = useState("");
  const [projects, setProjects] = useState(null);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);

  useEffect(() => {
    propertyService
      .getProperties({ status: "ACTIVE", limit: 50 })
      .then((r) => setProjects(r.data?.data?.properties || []))
      .catch(() => setProjects([]));
  }, []);

  const featured = useMemo(() => {
    if (!projects) return null;
    const ranked = [...projects].sort((a, b) => Number(b.startingPrice > 0) - Number(a.startingPrice > 0));
    const list = flatType ? ranked.filter((p) => p.configurations?.some((c) => c.type?.toLowerCase().includes(flatType.toLowerCase()))) : ranked;
    return list.slice(0, 6);
  }, [projects, flatType]);

  const cityCounts = useMemo(() => {
    const counts = {};
    for (const p of projects || []) if (p.city) counts[p.city.toLowerCase()] = (counts[p.city.toLowerCase()] || 0) + 1;
    return counts;
  }, [projects]);

  const stats = useMemo(() => {
    if (!projects) return null;
    const cities = new Set(projects.map((p) => p.city?.toLowerCase()).filter(Boolean));
    const types = new Set(projects.flatMap((p) => (p.configurations || []).map((c) => c.type?.match(/^\d+\.?\d*\s*(?:BHK|RK)/i)?.[0]?.toUpperCase())).filter(Boolean));
    return { projects: projects.length, cities: cities.size, types: types.size };
  }, [projects]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    else if (city) params.set("search", city);
    if (flatType) params.set("configuration", flatType);
    if (budget) params.set("maxPrice", budget);
    navigate(`/properties?${params.toString()}`);
  };

  const field =
    "h-12 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

  return (
    <div className="flex flex-col">
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=2000&q=80"
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/25" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-slate-950/70 to-transparent" />

        <div className="mx-auto max-w-7xl px-4 pt-16 pb-32 sm:px-6 sm:pt-24 sm:pb-40 lg:px-8 lg:pt-28">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-md ring-1 ring-white/20">
            <IoLocationOutline className="size-3.5 text-accent" />
            Pune · Mumbai · Baramati · Nashik
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl leading-[1.08] font-black tracking-tight sm:text-5xl lg:text-6xl">
            Find your dream home in <span className="text-accent">Maharashtra</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Verified apartments, townships and villas from trusted builders — with clear prices, real availability and home-loan support.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-12 rounded-xl bg-accent px-7 text-sm font-bold text-slate-950 hover:bg-accent/90">
              <Link to="/properties">Explore properties</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPartnerModalOpen(true)}
              className="h-12 cursor-pointer rounded-xl border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 hover:text-white"
            >
              List your property
            </Button>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 w-full max-w-6xl px-4 sm:-mt-24 sm:px-6 lg:px-8">
        <form onSubmit={handleSearch} role="search" className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <label className="relative col-span-2 block lg:col-span-1">
              <span className="sr-only">Locality or project</span>
              <IoSearch className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search locality or project" className={`${field} pl-10`} />
            </label>
            <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City" className={`${field} cursor-pointer`}>
              <option value="">All cities</option>
              {CITIES.map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
            <select value={flatType} onChange={(e) => setFlatType(e.target.value)} aria-label="Flat type" className={`${field} cursor-pointer`}>
              <option value="">Any flat type</option>
              {FLAT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Budget" className={`${field} col-span-2 cursor-pointer sm:col-span-1`}>
              {BUDGET_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
            <Button type="submit" className="col-span-2 h-12 cursor-pointer gap-2 rounded-xl px-7 text-sm font-bold sm:col-span-1">
              <IoSearch className="size-4" />
              Search
            </Button>
          </div>
        </form>

        {stats && stats.projects > 0 && (
          <dl className="mt-6 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card/60 text-center">
            {[
              [stats.projects, "Active projects"],
              [stats.cities, stats.cities === 1 ? "City" : "Cities"],
              [stats.types, "Flat types"],
            ].map(([value, label]) => (
              <div key={label} className="px-2 py-4">
                <dt className="text-2xl font-extrabold text-foreground">{value}</dt>
                <dd className="mt-0.5 text-xs text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <SectionHeading icon={IoHomeOutline} eyebrow="Browse by size" title="What size home are you looking for?" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {FLAT_TYPES.map((t) => (
            <Link
              key={t}
              to={`/properties?configuration=${encodeURIComponent(t)}`}
              className="group flex items-center justify-between rounded-2xl border border-border bg-card p-4 transition hover:border-accent/60 hover:shadow-md sm:p-5"
            >
              <span>
                <span className="block text-xl font-extrabold text-foreground sm:text-2xl">{t}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">View homes</span>
              </span>
              <span className="grid size-10 place-items-center rounded-full bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-slate-950">
                <IoArrowForward className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          icon={IoRibbonOutline}
          eyebrow="Featured"
          title="Properties worth discovering"
          desc="Handpicked projects from trusted developers and property partners."
          action={
            <Link to="/properties" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-foreground transition-colors hover:text-accent">
              View all properties <IoArrowForward className="size-4" />
            </Link>
          }
        />

        {flatType && (
          <p className="mt-4 text-sm text-muted-foreground">
            Showing <strong className="text-foreground">{flatType}</strong> homes.{" "}
            <button type="button" onClick={() => setFlatType("")} className="cursor-pointer font-semibold text-accent hover:underline">Clear</button>
          </p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured === null ? [0, 1, 2, 3, 4, 5].map((i) => <PropertyCardSkeleton key={i} />) : featured.map((p) => <PropertyCard key={p._id} property={p} showAi={false} />)}
        </div>
        {featured?.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No projects match this flat type yet. Browse the full catalogue instead.
          </div>
        )}
      </section>

      <section className="border-y border-border bg-secondary/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading icon={IoLocationOutline} eyebrow="Locations" title="Explore by city" desc="Residential hubs near employment corridors, schools and transit." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CITIES.map((c) => {
              const count = cityCounts[c.name.toLowerCase()] || 0;
              return (
                <Link
                  key={c.name}
                  to={`/properties?search=${encodeURIComponent(c.name)}`}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:border-accent/50 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img src={c.image} alt={c.name} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-4 bottom-3 text-white">
                      <span className="rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-md">
                        {projects === null ? "…" : count > 0 ? `${count} ${count === 1 ? "project" : "projects"}` : "Coming soon"}
                      </span>
                      <h3 className="mt-1.5 text-xl font-bold">{c.name}</h3>
                      <p className="line-clamp-1 text-xs text-slate-300">{c.sub}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading icon={IoBusinessOutline} eyebrow="Property types" title="Find the home that fits your life" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROPERTY_CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              to="/properties"
              className="card-elevated group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                <img src={cat.image} alt={cat.title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute top-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">{cat.tag}</span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-base font-bold text-foreground">{cat.title}</h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">{cat.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-accent">
                  Explore <IoArrowForward className="size-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading center eyebrow="Why Vistara" title="Buy with confidence" desc="Clear information from search to site visit." />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((w) => (
              <div key={w.title} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <span className="grid size-11 place-items-center rounded-xl bg-accent/15 text-accent">
                  <w.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading center icon={IoKeyOutline} eyebrow="Simple process" title="From search to keys" />
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.step} className="relative rounded-2xl border border-border bg-card p-6 shadow-xs">
              <span className="text-3xl font-black text-accent/80">{s.step}</span>
              <h3 className="mt-2 text-lg font-bold text-foreground">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <EmiCalculator />

      <section className="border-y border-border bg-secondary/40 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <SectionHeading icon={IoBusinessOutline} eyebrow="For builders & developers" title="List your project on Vistara" />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Showcase your project to serious home buyers, manage inventory and pricing, and receive qualified enquiries in one dashboard.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Dedicated project page with floor plans and amenities", "Live availability and pricing per flat type", "Enquiries delivered to your team's dashboard"].map((t) => (
                <li key={t} className="flex items-start gap-2 text-foreground">
                  <IoCheckmarkCircle className="mt-0.5 size-4 shrink-0 text-accent" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => setPartnerModalOpen(true)} className="h-11 cursor-pointer rounded-xl px-6 text-sm font-bold">
                Partner with us
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-xl px-6 text-sm font-semibold">
                <Link to="/developers">View developers</Link>
              </Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-border shadow-md">
            <img src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80" alt="Residential township" loading="lazy" className="aspect-[4/3] size-full object-cover" />
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground sm:py-20">
        <div className="mx-auto max-w-3xl space-y-4 px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your next address starts here.</h2>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
            Explore verified projects, compare prices and book a site visit — all in one place.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild className="h-12 rounded-xl bg-accent px-7 text-sm font-bold text-slate-950 hover:bg-accent/90">
              <Link to="/properties">Explore properties</Link>
            </Button>
            <Button onClick={() => setPartnerModalOpen(true)} variant="outline" className="h-12 cursor-pointer rounded-xl border-white/30 bg-transparent px-7 text-sm font-semibold text-primary-foreground hover:bg-white/10 hover:text-primary-foreground">
              List your property
            </Button>
          </div>
        </div>
      </section>

      <PartnerModal open={partnerModalOpen} onOpenChange={setPartnerModalOpen} />
    </div>
  );
}

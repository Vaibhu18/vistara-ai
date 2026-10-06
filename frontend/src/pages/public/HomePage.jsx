import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IoSearch,
  IoMicOutline,
  IoShieldCheckmarkOutline,
  IoLanguageOutline,
  IoDocumentTextOutline,
  IoArrowForward,
  IoSparklesOutline,
  IoLocationOutline,
  IoCallOutline,
  IoCheckmarkCircle,
  IoTimeOutline,
  IoCalculatorOutline,
  IoCardOutline,
  IoBusinessOutline,
  IoHomeOutline,
  IoKeyOutline,
  IoRibbonOutline,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import PropertyCard, { PropertyCardSkeleton } from "@/components/reusables/PropertyCard";
import { propertyService } from "@/services/property.service";
import { useAssistant } from "@/components/voice/AssistantFlow";
import PartnerModal from "@/components/modals/PartnerModal";
import { formatInr } from "@/components/reusables";

const BUDGET_OPTIONS = [
  { value: "", label: "Any Budget" },
  { value: "3500000", label: "Up to ₹35 Lakh" },
  { value: "5000000", label: "Up to ₹50 Lakh" },
  { value: "8000000", label: "Up to ₹80 Lakh" },
  { value: "12000000", label: "Up to ₹1.2 Crore" },
  { value: "25000000", label: "Up to ₹2.5 Crore" },
];

const CONFIG_TABS = ["All", "1 BHK", "2 BHK", "3 BHK", "4 BHK"];
const LOCATIONS = [
  {
    name: "Pune",
    sub: "Baner, Kharadi, Kothrud, Hinjawadi",
    image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
    count: "4 Active Projects",
  },
  {
    name: "Mumbai",
    sub: "Mulund, Thane, Western Suburbs",
    image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=800&q=80",
    count: "2 Active Projects",
  },
  {
    name: "Baramati",
    sub: "MIDC Bypass, Vidyanagari",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
    count: "2 Active Projects",
  },
  {
    name: "Nashik",
    sub: "Gangapur Road, Indira Nagar",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    count: "Coming Soon",
  },
];

const PROPERTY_CATEGORIES = [
  {
    title: "Luxury High-Rise",
    desc: "Modern towers with sky amenities & smart home technology",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80",
    tag: "High Demand",
  },
  {
    title: "Eco Townships",
    desc: "Integrated master communities with lush gardens & sports clubs",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&q=80",
    tag: "Family Choice",
  },
  {
    title: "Boutique Residences",
    desc: "Ready-to-move low-density apartments in established central hubs",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80",
    tag: "Ready OC",
  },
  {
    title: "Crown Penthouses",
    desc: "Panoramic multi-level terrace residences with private decks",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80",
    tag: "Exclusive",
  },
];

const SAMPLE_AI_QUERIES = [
  {
    mr: "२ BHK फ्लॅटची किंमत किती आहे आणि parking समाविष्ट आहे का?",
    en: "What is the 2 BHK price and is parking included?",
  },
  {
    mr: "SBI किंवा HDFC बँकेचे गृहकर्ज मंजूर आहे का?",
    en: "Is home loan approved by SBI or HDFC Bank?",
  },
  {
    mr: "मी रविवारी प्रत्यक्ष साईट व्हिजिट करू शकतो का?",
    en: "Can I schedule a site visit this Sunday?",
  },
  {
    mr: "पझेशन कधी मिळणार आणि PMAY 2.0 अनुदान लागू आहे का?",
    en: "When is the possession and is PMAY 2.0 subsidy eligible?",
  },
];

const WHY_VISTARA = [
  {
    icon: IoShieldCheckmarkOutline,
    title: "100% Verified Developer Data",
    desc: "Zero broker misinformation. Configurations, pricing, and possession dates come directly from verified builder records and MahaRERA filings.",
  },
  {
    icon: IoLanguageOutline,
    title: "Conversational Marathi Voice AI",
    desc: "Speak naturally in Marathi, Hindi, or English. Ask follow-up questions and interrupt naturally without robotic IVR menu trees.",
  },
  {
    icon: IoDocumentTextOutline,
    title: "Gemini AI Summaries & Site Visits",
    desc: "Google Gemini scores your requirements, summarizes the conversation, and schedules priority site visits directly with on-site builder teams.",
  },
  {
    icon: IoCardOutline,
    title: "Pre-Approved Bank Partnerships",
    desc: "Seamless funding through top nationalized and private banks (SBI, HDFC, ICICI, BoM) with up to 90% loan assistance.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Discover",
    desc: "Explore verified residential developments across Maharashtra filtered by city, budget, and layout.",
  },
  {
    step: "02",
    title: "Talk to AI",
    desc: "Ask real-time questions out loud in Marathi or English about carpet area, possession, and bank loan approvals.",
  },
  {
    step: "03",
    title: "Connect",
    desc: "Receive instant official cost sheets, floor brochures, and AI-summarized lead dispatch with zero spam.",
  },
  {
    step: "04",
    title: "Visit",
    desc: "Confirm your priority site visit pass directly with the developer’s authorized project team.",
  },
];

function calculateEmi(principal, annualRate, tenureYears) {
  const r = annualRate / 12 / 100;
  const n = tenureYears * 12;
  if (r === 0) return principal / n;
  const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return Math.round(emi);
}

export default function HomePage() {
  const navigate = useNavigate();
  const assistant = useAssistant();

  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedConfig, setSelectedConfig] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [featured, setFeatured] = useState(null);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);

  // EMI Calculator State
  const [propertyPrice, setPropertyPrice] = useState(5000000); // 50 Lakh
  const [downPaymentPercent, setDownPaymentPercent] = useState(20); // 20%
  const [tenureYears, setTenureYears] = useState(20); // 20 Years
  const [interestRate, setInterestRate] = useState(8.5); // 8.5%

  const loanAmount = useMemo(() => {
    return Math.round(propertyPrice * (1 - downPaymentPercent / 100));
  }, [propertyPrice, downPaymentPercent]);

  const downPaymentAmount = useMemo(() => {
    return Math.round(propertyPrice * (downPaymentPercent / 100));
  }, [propertyPrice, downPaymentPercent]);

  const monthlyEmi = useMemo(() => {
    return calculateEmi(loanAmount, interestRate, tenureYears);
  }, [loanAmount, interestRate, tenureYears]);

  const totalPayment = useMemo(() => {
    return monthlyEmi * tenureYears * 12;
  }, [monthlyEmi, tenureYears]);

  const totalInterest = useMemo(() => {
    return Math.max(0, totalPayment - loanAmount);
  }, [totalPayment, loanAmount]);

  useEffect(() => {
    propertyService
      .getProperties({ status: "ACTIVE", limit: 9 })
      .then((r) => setFeatured(r.data?.data?.properties || []))
      .catch(() => setFeatured([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (selectedCity !== "All") params.set("search", selectedCity);
    if (selectedConfig !== "All") params.set("configuration", selectedConfig);
    if (selectedBudget) params.set("maxPrice", selectedBudget);
    navigate(`/properties?${params.toString()}`);
  };

  const filteredFeatured = useMemo(() => {
    if (!featured) return null;
    let list = featured;
    if (selectedConfig !== "All") {
      list = list.filter((p) =>
        p.configurations?.some((c) => c.type.toLowerCase().includes(selectedConfig.toLowerCase())),
      );
    }
    return list.slice(0, 6);
  }, [featured, selectedConfig]);

  const handleDemoCall = () => {
    if (featured && featured.length > 0) {
      assistant?.open({ property: featured[0], mode: "INBOUND" });
    } else {
      assistant?.open({ mode: "INBOUND" });
    }
  };

  return (
    <div className="flex flex-col">
      {/* ===================== HERO SECTION ===================== */}
      <section className="relative overflow-hidden bg-[#0D121F] text-white">
        {/* Subtle Architectural Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 filter grayscale mix-blend-luminosity"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1800&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D121F]/95 via-[#0D121F]/85 to-[#0D121F]" />

        {/* Ambient Subtle Warm Bronze Glow */}
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-accent/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-20 sm:px-6 sm:pt-28 sm:pb-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent backdrop-blur-md">
              <IoSparklesOutline className="size-3.5 text-accent" />
              <span>THE FUTURE OF PROPERTY DISCOVERY</span>
            </div>

            {/* Headline */}
            <h1 className="mt-5 text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.12]">
              Find a place that feels like yours.
            </h1>

            {/* Supporting Text */}
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Discover thoughtfully selected properties, trusted developers and opportunities designed around the way you want to live.
            </p>

            {/* Quick CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                asChild
                className="h-11 rounded-xl px-7 text-xs font-bold bg-white text-slate-950 hover:bg-slate-100 shadow-md"
              >
                <Link to="/properties">Explore Properties</Link>
              </Button>
              <Button
                type="button"
                onClick={() => setPartnerModalOpen(true)}
                variant="outline"
                className="h-11 rounded-xl px-6 text-xs font-semibold border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur-sm"
              >
                List Your Property
              </Button>
            </div>

            {/* ===================== Search Interface ===================== */}
            <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-4 sm:p-5 backdrop-blur-xl shadow-2xl text-left">
              {/* Configuration Quick Switcher */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-white/10 text-xs">
                <span className="text-slate-400 font-semibold mr-1 shrink-0">Flat Type:</span>
                {CONFIG_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedConfig(tab)}
                    className={`rounded-lg px-3 py-1 font-semibold transition-all cursor-pointer ${
                      selectedConfig === tab
                        ? "bg-accent text-white shadow-xs"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Form Row */}
              <form onSubmit={handleSearch} className="mt-3.5 grid gap-2.5 sm:grid-cols-[1.2fr_1fr_1fr_auto]" role="search">
                {/* Search Text */}
                <div className="relative">
                  <IoLocationOutline className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-accent" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Locality or project name"
                    aria-label="Search properties"
                    className="h-11 w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-3 text-xs text-white placeholder-slate-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                </div>

                {/* City Dropdown */}
                <div className="relative">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    aria-label="Select City"
                    className="h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white focus:border-accent focus:outline-none cursor-pointer"
                  >
                    <option value="All" className="bg-slate-900 text-white">All Locations</option>
                    <option value="Pune" className="bg-slate-900 text-white">Pune</option>
                    <option value="Mumbai" className="bg-slate-900 text-white">Mumbai</option>
                    <option value="Baramati" className="bg-slate-900 text-white">Baramati</option>
                    <option value="Nashik" className="bg-slate-900 text-white">Nashik</option>
                  </select>
                </div>

                {/* Budget Range */}
                <div className="relative">
                  <select
                    value={selectedBudget}
                    onChange={(e) => setSelectedBudget(e.target.value)}
                    aria-label="Select Budget"
                    className="h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white focus:border-accent focus:outline-none cursor-pointer"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b.value} value={b.value} className="bg-slate-900 text-white">
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="h-11 rounded-xl px-6 text-xs font-bold gap-2 bg-accent text-white hover:bg-accent/90 shadow-md cursor-pointer"
                >
                  <IoSearch className="size-4" />
                  <span>Search</span>
                </Button>
              </form>
            </div>
          </div>

          {/* ===================== TRUST & METRICS STRIP ===================== */}
          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">100%</p>
              <p className="mt-1 text-xs text-slate-400">MahaRERA Verified Listings</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-accent">500+</p>
              <p className="mt-1 text-xs text-slate-400">Developer &amp; Partner Units</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">Top Banks</p>
              <p className="mt-1 text-xs text-slate-400">SBI, HDFC &amp; ICICI Approved</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">मराठी AI</p>
              <p className="mt-1 text-xs text-slate-400">Conversational Voice Concierge</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FEATURED PROPERTIES SECTION ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <IoRibbonOutline className="size-3.5" /> Curated Collection
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Properties worth discovering
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Explore handpicked spaces from trusted developers and property partners.
            </p>
          </div>

          <Link
            to="/properties"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground hover:text-accent transition-colors"
          >
            <span>View all inventory</span>
            <IoArrowForward className="size-3.5" />
          </Link>
        </div>

        {/* Property Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFeatured === null
            ? [0, 1, 2, 3, 4, 5].map((i) => <PropertyCardSkeleton key={i} />)
            : filteredFeatured.map((p) => <PropertyCard key={p._id} property={p} />)}
        </div>

        {filteredFeatured?.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No properties found for this specific flat type. View our full property catalogue.
          </div>
        )}
      </section>

      {/* ===================== EXPLORE BY PRIME LOCATION ===================== */}
      <section className="bg-secondary/40 border-y border-border py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <IoLocationOutline className="size-3.5" /> Regional Centers
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Explore by Prime Location
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Discover residential hubs situated near employment corridors, educational clusters, and rapid transit.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LOCATIONS.map((loc) => (
              <Link
                key={loc.name}
                to={`/properties?search=${loc.name}`}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:border-accent/50 hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                  <img
                    src={loc.image}
                    alt={loc.name}
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="rounded-md bg-white/20 backdrop-blur-md px-2 py-0.5 text-[10px] font-semibold text-white">
                      {loc.count}
                    </span>
                    <h3 className="mt-1 text-lg font-bold tracking-tight text-white group-hover:text-accent transition-colors">
                      {loc.name}
                    </h3>
                    <p className="text-[11px] text-slate-300 line-clamp-1">{loc.sub}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PROPERTY CATEGORIES ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <IoHomeOutline className="size-3.5" /> Tailored Lifestyles
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Architectural Typologies
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Select residential formats designed to balance privacy, green spaces, and community recreation.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROPERTY_CATEGORIES.map((cat) => (
            <div
              key={cat.title}
              className="card-elevated flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
            >
              <div className="aspect-[16/10] overflow-hidden bg-muted relative">
                <img src={cat.image} alt={cat.title} className="size-full object-cover" />
                <span className="absolute top-2.5 right-2.5 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  {cat.tag}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">{cat.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{cat.desc}</p>
                </div>
                <Link
                  to="/properties"
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:underline"
                >
                  <span>Explore category</span>
                  <IoArrowForward className="size-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== DEDICATED AI EXPERIENCE SECTION ===================== */}
      <section className="bg-[#0B0F19] text-white py-16 sm:py-24 border-y border-white/10 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 top-1/2 -translate-y-1/2 size-[500px] rounded-full bg-accent/10 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left Narrative */}
            <div className="space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1 text-xs font-semibold text-accent">
                <IoMicOutline className="size-4" /> Conversational Real Estate AI
              </span>

              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                Your property search, <br />
                <span className="text-accent">made smarter.</span>
              </h2>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Tell Vistara what you are looking for and discover properties that match your exact lifestyle.
                Engineered specifically for Indian property transactions with natural Marathi and Marathi-English mixed speech.
              </p>

              {/* Sample Queries Showcase */}
              <div className="space-y-2.5 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Ask out loud or in writing:
                </p>
                {SAMPLE_AI_QUERIES.map((q, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white">{q.mr}</p>
                      <p className="text-[11px] text-slate-400">{q.en}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Button
                  onClick={handleDemoCall}
                  className="h-11 rounded-xl px-6 text-xs font-bold gap-2 bg-accent text-white hover:bg-accent/90 shadow-lg shadow-accent/20"
                >
                  <IoMicOutline className="size-4" />
                  <span>Start Marathi Voice Call</span>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl px-6 text-xs font-semibold border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link to="/properties">Browse Verified Inventory</Link>
                </Button>
              </div>
            </div>

            {/* Right: Simulated Active Call Display */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-black/50 p-6 shadow-2xl backdrop-blur-xl">
                {/* Call Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-3 rounded-full bg-emerald-400 animate-ping" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-accent">Active AI Voice Session</p>
                      <p className="text-[11px] text-slate-300">Vistara Prime Towers • Pune</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-400">01:42</span>
                </div>

                {/* Simulated Conversation Transcript */}
                <div className="mt-5 space-y-3.5 text-xs">
                  <div className="flex flex-col gap-1 rounded-2xl rounded-tl-sm bg-white/10 p-3 text-white max-w-[88%]">
                    <span className="font-bold text-accent flex items-center gap-1 text-[11px]">
                      <IoSparklesOutline className="size-3" /> Vistara AI Assistant
                    </span>
                    <p className="leading-relaxed">
                      नमस्कार! Vistara Prime Towers मध्ये २ BHK चे क्षेत्रफळ ११२० sq.ft असून किंमत ८५ लाखांपासून सुरू होते.
                    </p>
                  </div>

                  <div className="ml-auto flex flex-col gap-1 rounded-2xl rounded-tr-sm bg-accent/25 p-3 text-white max-w-[88%] text-right border border-accent/20">
                    <span className="font-bold text-slate-300 text-[11px]">Customer (Rahul)</span>
                    <p className="leading-relaxed">लोन सुविधा आणि पार्किंग बद्दल माहिती द्या.</p>
                  </div>

                  <div className="flex flex-col gap-1 rounded-2xl rounded-tl-sm bg-white/10 p-3 text-white max-w-[88%]">
                    <span className="font-bold text-accent flex items-center gap-1 text-[11px]">
                      <IoSparklesOutline className="size-3" /> Vistara AI Assistant
                    </span>
                    <p className="leading-relaxed">
                      SBI आणि HDFC कडून ८०% पर्यंत गृहकर्ज मंजूर आहे. सोबत Covered EV-Ready Parking समाविष्ट आहे!
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
                  <p className="text-[11px] font-semibold text-emerald-400 flex items-center justify-center gap-1.5">
                    <IoCheckmarkCircle className="size-3.5" /> Gemini automatically generates lead score &amp; schedules visit
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== WHY VISTARA AI SECTION ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:py-24 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <IoShieldCheckmarkOutline className="size-3.5" /> High-Trust Ecosystem
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            More than a property search.
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground">
            Structured records, direct developer representations, and verified banking partners.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {WHY_VISTARA.map((w, idx) => (
            <div
              key={idx}
              className="card-elevated flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <w.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">{w.title}</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== HOW IT WORKS (4 STEPS) ===================== */}
      <section className="bg-secondary/40 border-y border-border py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <IoKeyOutline className="size-3.5" /> Seamless Process
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              How Vistara AI Works
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
            {HOW_IT_WORKS.map((h) => (
              <div key={h.step} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <span className="text-2xl font-black text-accent">{h.step}</span>
                <h3 className="mt-2 text-base font-bold text-foreground">{h.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== INTERACTIVE EMI CALCULATOR ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <IoCalculatorOutline className="size-3.5" /> Home Loan Planning
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Instant Home Loan &amp; EMI Estimator
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Estimate your monthly instalment across our approved partner banks (SBI, HDFC, ICICI, Axis).
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
          {/* Sliders Console */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-muted-foreground">Property Price</span>
                <span className="text-foreground text-sm">{formatInr(propertyPrice)}</span>
              </div>
              <input
                type="range"
                min="2000000"
                max="20000000"
                step="250000"
                value={propertyPrice}
                onChange={(e) => setPropertyPrice(Number(e.target.value))}
                className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>₹20 Lakh</span>
                <span>₹1 Crore</span>
                <span>₹2 Crore</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-muted-foreground">Down Payment ({downPaymentPercent}%)</span>
                <span className="text-foreground text-sm">{formatInr(downPaymentAmount)}</span>
              </div>
              <input
                type="range"
                min="10"
                max="40"
                step="5"
                value={downPaymentPercent}
                onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>10% (Min)</span>
                <span>20% (Standard)</span>
                <span>40%</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-muted-foreground">Loan Tenure</span>
                  <span className="text-foreground text-sm">{tenureYears} Years</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-muted-foreground">Interest Rate (p.a.)</span>
                  <span className="text-foreground text-sm">{interestRate}%</span>
                </div>
                <input
                  type="range"
                  min="7.5"
                  max="11.0"
                  step="0.25"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-accent h-2 bg-muted rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Breakdown Box */}
          <div className="rounded-2xl border border-accent/30 bg-card p-6 shadow-md lg:col-span-5 space-y-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Estimated Monthly EMI
              </span>
              <p className="mt-1 text-3xl font-black tracking-tight text-accent">
                ₹{monthlyEmi.toLocaleString("en-IN")}<span className="text-xs font-medium text-muted-foreground"> /month</span>
              </p>
            </div>

            <div className="space-y-2.5 border-t border-border pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Principal Loan Amount</span>
                <span className="font-bold text-foreground">{formatInr(loanAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Interest Payable</span>
                <span className="font-bold text-foreground">{formatInr(totalInterest)}</span>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2 font-bold text-sm">
                <span>Total Amount Payable</span>
                <span className="text-foreground">{formatInr(totalPayment)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-secondary/60 p-3 space-y-1.5 text-xs">
              <p className="font-semibold text-foreground text-[11px]">Approved Banking Partners:</p>
              <div className="flex flex-wrap gap-1.5">
                {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Bank of Maharashtra"].map((b) => (
                  <span key={b} className="rounded bg-card px-2 py-0.5 text-[10px] font-medium border border-border">
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <Button
              onClick={handleDemoCall}
              className="w-full h-11 rounded-xl text-xs font-bold gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <IoMicOutline className="size-4 text-accent" />
              <span>Talk to AI About Loan Approvals</span>
            </Button>
          </div>
        </div>
      </section>

      {/* ===================== DEVELOPERS & PARTNERS SECTION ===================== */}
      <section className="bg-secondary/40 border-y border-border py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
                <IoBusinessOutline className="size-3.5" /> For Builders &amp; Developers
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Build your property presence with Vistara.
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Add projects, manage inventory, receive inquiries, showcase properties, connect with pre-screened buyers, and track leads with automated voice call dispatch.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  onClick={() => setPartnerModalOpen(true)}
                  className="h-11 rounded-xl px-6 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Partner with Vistara
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl px-6 text-xs font-semibold"
                >
                  <Link to="/developers">View Developer Network</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                ["MahaRERA Listing", "Direct verified project page with transparent floor specs."],
                ["AI Marathi Concierge", "24/7 bilingual voice answers for your prospective buyers."],
                ["Site Visit Dispatch", "Automated confirmation and reminder notifications."],
                ["Executive Dashboard", "Real-time CRM lead management and conversation summaries."],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-1">
                  <h4 className="text-xs font-bold text-foreground">{t}</h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FINAL CALL TO ACTION ===================== */}
      <section className="bg-primary text-primary-foreground py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Your next address starts here.
          </h2>
          <p className="text-xs sm:text-sm text-primary-foreground/80 max-w-xl mx-auto leading-relaxed">
            Explore properties, discover opportunities and connect with the people who can help you move forward.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="h-11 rounded-xl px-7 text-xs font-bold bg-white text-slate-950 hover:bg-slate-100 shadow-md"
            >
              <Link to="/properties">Explore Properties</Link>
            </Button>
            <Button
              onClick={() => setPartnerModalOpen(true)}
              variant="outline"
              className="h-11 rounded-xl px-7 text-xs font-bold bg-white text-slate-950 hover:bg-slate-100 shadow-md"
            >
              List Your Property
            </Button>
          </div>
        </div>
      </section>

      <PartnerModal open={partnerModalOpen} onOpenChange={setPartnerModalOpen} />
    </div>
  );
}

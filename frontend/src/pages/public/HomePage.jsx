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
  IoCheckmarkDoneOutline,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import PropertyCard, { PropertyCardSkeleton } from "@/components/reusables/PropertyCard";
import { propertyService } from "@/services/property.service";
import { useAssistant } from "@/components/voice/AssistantFlow";
import { formatInr } from "@/components/reusables";

const BUDGET_OPTIONS = [
  { value: "", label: "Any Budget" },
  { value: "3500000", label: "Up to ₹35 Lakh" },
  { value: "5000000", label: "Up to ₹50 Lakh" },
  { value: "8000000", label: "Up to ₹80 Lakh" },
  { value: "12000000", label: "Up to ₹1.2 Crore" },
  { value: "25000000", label: "Up to ₹2.5 Crore" },
];

const CONFIG_TABS = ["All", "1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK"];
const POPULAR_CITIES = ["All Cities", "Baramati", "Pune", "Mumbai", "Thane", "Nashik"];

const SAMPLE_MARATHI_QUERIES = [
  { mr: "2 BHK ची किंमत आणि parking आहे का?", en: "What is the 2 BHK price & is parking included?" },
  { mr: "SBI किंवा HDFC कडून loan मंजूर आहे का?", en: "Is home loan approved from SBI or HDFC?" },
  { mr: "मी Sunday ला site visit करू शकतो का?", en: "Can I do a site visit this Sunday?" },
  { mr: "Possession कधी मिळणार आणि PMAY अनुदान लागू आहे का?", en: "When is possession & is PMAY subsidy eligible?" },
];

const WHY_VISTARA = [
  {
    icon: IoShieldCheckmarkOutline,
    title: "100% Verified Developer Data",
    desc: "No broker misinformation. Flat configurations, pricing, and possession dates come directly from verified builder records and MahaRERA filings.",
  },
  {
    icon: IoLanguageOutline,
    title: "Conversational Marathi Voice AI",
    desc: "Speak naturally in Marathi, Hindi, or English. Ask follow-up questions and interrupt naturally without robotic IVR menu trees.",
  },
  {
    icon: IoDocumentTextOutline,
    title: "Gemini AI Summaries & Site Visits",
    desc: "Google Gemini scores your requirements, summarizes the conversation, and schedules priority site visits with the developer's on-site team.",
  },
];

/* Interactive EMI Calculator Helper */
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
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [selectedConfig, setSelectedConfig] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [featured, setFeatured] = useState(null);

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
    if (selectedCity !== "All Cities") params.set("search", selectedCity);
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
      navigate("/properties");
    }
  };

  return (
    <div className="flex flex-col">
      {/* ===================== HERO SECTION ===================== */}
      <section className="relative overflow-hidden bg-[#070D24] text-white">
        {/* Background Architectural Backdrop with Dark Gradient Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay filter blur-[1px]"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070D24]/90 via-[#070D24]/80 to-[#070D24]" />

        {/* Ambient radial lighting */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-[650px] rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -right-40 size-[500px] rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-24 sm:px-6 sm:pt-28 sm:pb-32 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-cyan-300 backdrop-blur-md">
              <IoSparklesOutline className="size-3.5 text-cyan-300" />
              <span>Where Real Estate Meets AI • Vistara 2.0</span>
            </div>

            {/* Main Headline */}
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl sm:leading-[1.15]">
              Find your next home. <br />
              <span className="bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                Ask anything out loud.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Explore verified residential projects in Maharashtra with approved bank loans. Talk directly with our real-estate AI assistant in{" "}
              <strong className="text-white">Marathi, Hindi, or English</strong> — no waiting for broker callbacks.
            </p>

            {/* ===================== Real Estate Search Box ===================== */}
            <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 sm:p-5 backdrop-blur-xl shadow-2xl">
              {/* Configuration Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-white/10">
                <span className="text-xs font-medium text-slate-300 mr-1 hidden sm:inline">Flat Type:</span>
                {CONFIG_TABS.map((cfg) => (
                  <button
                    key={cfg}
                    type="button"
                    onClick={() => setSelectedConfig(cfg)}
                    className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      selectedConfig === cfg
                        ? "bg-primary text-white shadow-sm"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {cfg}
                  </button>
                ))}
              </div>

              {/* Popular Cities Quick Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-2.5 pb-2 text-xs">
                <span className="text-slate-400 font-medium">Quick Location:</span>
                {POPULAR_CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`rounded-md px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer ${
                      selectedCity === city
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>

              {/* Inputs & CTA Row */}
              <form onSubmit={handleSearch} className="mt-2.5 grid gap-2.5 sm:grid-cols-[1.5fr_1fr_auto]" role="search">
                {/* Locality / Project Search */}
                <div className="relative flex-1">
                  <IoLocationOutline className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-cyan-400" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search project name, locality, or city"
                    aria-label="Search properties"
                    className="h-12 w-full rounded-xl border border-white/15 bg-slate-900/60 pl-10 pr-3 text-sm text-white placeholder-slate-400 shadow-inner focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                  />
                </div>

                {/* Budget Range Dropdown */}
                <div className="relative">
                  <select
                    value={selectedBudget}
                    onChange={(e) => setSelectedBudget(e.target.value)}
                    aria-label="Select budget"
                    className="h-12 w-full appearance-none rounded-xl border border-white/15 bg-slate-900/60 px-4 text-sm text-white shadow-inner focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30 cursor-pointer"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b.value} value={b.value} className="bg-slate-900 text-white">
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search Button */}
                <Button
                  type="submit"
                  className="h-12 rounded-xl px-7 text-sm font-bold gap-2 shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all cursor-pointer"
                >
                  <IoSearch className="size-4" />
                  <span>Search Properties</span>
                </Button>
              </form>
            </div>

            {/* Quick Voice Demo CTA */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                onClick={handleDemoCall}
                variant="outline"
                className="h-10 rounded-full border-cyan-400/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 hover:text-white gap-2 text-xs font-semibold backdrop-blur-md"
              >
                <IoMicOutline className="size-4 animate-pulse text-cyan-300" />
                <span>Talk to AI Voice Assistant (Live Demo)</span>
              </Button>
            </div>
          </div>

          {/* Trust Metric Strip */}
          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">100%</p>
              <p className="mt-1 text-xs text-slate-400">MahaRERA &amp; Builder Verified</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-cyan-400">मराठी + EN</p>
              <p className="mt-1 text-xs text-slate-400">Bilingual Voice Assistant</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">Top Banks</p>
              <p className="mt-1 text-xs text-slate-400">SBI, HDFC &amp; ICICI Approved</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">0%</p>
              <p className="mt-1 text-xs text-slate-400">Zero Brokerage Fee</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FEATURED PROJECTS ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-primary">
              <IoSparklesOutline className="size-3.5" /> Handpicked Projects
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Featured Residential Projects
            </h2>
            <p className="text-sm text-muted-foreground">
              Direct builder pricing, bank approvals, verified floor plans, and ready for site visits.
            </p>
          </div>

          <Link
            to="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>View all properties</span>
            <IoArrowForward className="size-4" />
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
            No projects currently match this flat type. Browse our complete inventory.
          </div>
        )}
      </section>

      {/* ===================== INTERACTIVE EMI CALCULATOR (2.0 FEATURE) ===================== */}
      <section className="bg-muted/40 border-y border-border py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <IoCalculatorOutline className="size-4" /> Home Loan Planning
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Instant Home Loan &amp; EMI Estimator
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Estimate your monthly instalment across our approved partner banks (SBI, HDFC, ICICI, Axis).
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
            {/* Sliders Console */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs lg:col-span-7 space-y-6">
              {/* Property Price Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-muted-foreground">Property Price</span>
                  <span className="text-foreground font-bold">{formatInr(propertyPrice)}</span>
                </div>
                <input
                  type="range"
                  min="2000000"
                  max="20000000"
                  step="250000"
                  value={propertyPrice}
                  onChange={(e) => setPropertyPrice(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>₹20 Lakh</span>
                  <span>₹1 Crore</span>
                  <span>₹2 Crore</span>
                </div>
              </div>

              {/* Down Payment % Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-muted-foreground">Down Payment ({downPaymentPercent}%)</span>
                  <span className="text-foreground font-bold">{formatInr(downPaymentAmount)}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="40"
                  step="5"
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>10% (Min)</span>
                  <span>20% (Standard)</span>
                  <span>40%</span>
                </div>
              </div>

              {/* Loan Tenure & Interest Rate */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-muted-foreground">Loan Tenure</span>
                    <span className="text-foreground font-bold">{tenureYears} Years</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="5"
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>5 Yrs</span>
                    <span>20 Yrs</span>
                    <span>30 Yrs</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-muted-foreground">Interest Rate (p.a.)</span>
                    <span className="text-foreground font-bold">{interestRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="7.5"
                    max="11.0"
                    step="0.25"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>7.5%</span>
                    <span>8.5% (Avg)</span>
                    <span>11.0%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Calculated Breakdown Card */}
            <div className="rounded-2xl border border-primary/20 bg-card p-6 shadow-md lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Estimated Monthly EMI
                </span>
                <p className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-primary">
                  ₹{monthlyEmi.toLocaleString("en-IN")}<span className="text-sm font-semibold text-muted-foreground"> /month</span>
                </p>
              </div>

              <div className="space-y-3 border-t border-border pt-4 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Principal Loan Amount</span>
                  <span className="font-bold text-foreground">{formatInr(loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Interest Payable</span>
                  <span className="font-bold text-foreground">{formatInr(totalInterest)}</span>
                </div>
                <div className="flex justify-between border-t border-border/60 pt-2 font-bold">
                  <span>Total Amount (Principal + Interest)</span>
                  <span className="text-foreground">{formatInr(totalPayment)}</span>
                </div>
              </div>

              {/* Approved Bank Badges */}
              <div className="rounded-xl border border-border bg-muted/40 p-3.5 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Pre-Approved Loan Partners:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["SBI Home Loans", "HDFC Bank", "ICICI Bank", "Axis Bank"].map((bank) => (
                    <span
                      key={bank}
                      className="rounded-md bg-card border border-border px-2 py-0.5 text-xs font-medium text-foreground"
                    >
                      {bank}
                    </span>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleDemoCall}
                className="w-full h-11 rounded-xl font-bold gap-2 text-xs shadow-md shadow-primary/20"
              >
                <IoMicOutline className="size-4" />
                <span>Ask AI About Loan Eligibility</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== AI VOICE SHOWCASE SECTION ===================== */}
      <section className="bg-gradient-to-b from-navy via-slate-900 to-navy text-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left Content */}
            <div className="space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
                <IoMicOutline className="size-4" /> Conversational Real Estate AI
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                No endless forms. <br />
                <span className="bg-gradient-to-r from-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                  Just speak like a normal phone call.
                </span>
              </h2>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Vistara AI is programmed specifically for Indian real estate. It understands natural Marathi, Marathi-English
                mix, and Hindi. It answers accurately using verified builder documents and never invents fake prices.
              </p>

              {/* Sample Questions Showcase */}
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Sample questions you can ask out loud:
                </p>
                {SAMPLE_MARATHI_QUERIES.map((q, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{q.mr}</p>
                      <p className="text-xs text-slate-400">{q.en}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Button
                  onClick={handleDemoCall}
                  className="h-12 rounded-xl px-6 font-bold gap-2 text-sm shadow-xl shadow-cyan-500/20 bg-gradient-to-r from-cyan-500 to-primary hover:from-cyan-400 hover:to-primary/90 text-white"
                >
                  <IoCallOutline className="size-4" />
                  <span>Start Conversation with Vistara AI</span>
                </Button>
              </div>
            </div>

            {/* Right: Interactive Calling Mockup Card */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900/90 to-[#060D26]/90 p-6 shadow-2xl backdrop-blur-xl">
                {/* Header Mockup */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-3 rounded-full bg-emerald-400 animate-ping" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">Active AI Call</p>
                      <p className="text-xs text-slate-300">Green Valley Residency • Baramati</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-400">01:42</span>
                </div>

                {/* Simulated Conversation Transcript */}
                <div className="mt-5 space-y-3.5 text-xs">
                  <div className="flex flex-col gap-1 rounded-2xl rounded-tl-sm bg-white/10 p-3 text-white max-w-[85%]">
                    <span className="font-bold text-cyan-300 flex items-center gap-1">
                      <IoSparklesOutline className="size-3" /> Vistara AI
                    </span>
                    <p className="leading-relaxed">
                      नमस्कार राहुलजी! Green Valley Residency मध्ये २ BHK चे क्षेत्रफळ ९५० sq.ft असून किंमत ४२ लाखांपासून सुरू होते.
                    </p>
                  </div>

                  <div className="ml-auto flex flex-col gap-1 rounded-2xl rounded-tr-sm bg-primary/40 p-3 text-white max-w-[85%] text-right">
                    <span className="font-bold text-slate-200">Rahul (Customer)</span>
                    <p className="leading-relaxed">मला पार्किंग मिळेल का आणि रविवारी साईट व्हिजिट शक्य आहे का?</p>
                  </div>

                  <div className="flex flex-col gap-1 rounded-2xl rounded-tl-sm bg-white/10 p-3 text-white max-w-[85%]">
                    <span className="font-bold text-cyan-300 flex items-center gap-1">
                      <IoSparklesOutline className="size-3" /> Vistara AI
                    </span>
                    <p className="leading-relaxed">
                      हो नक्कीच! प्रत्येक २ BHK सोबत Covered Car Parking समाविष्ट आहे. मी रविवारसाठी तुमची Site Visit शेड्यूल करू का?
                    </p>
                  </div>
                </div>

                {/* Live Transcript Status Tag */}
                <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
                  <p className="text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5">
                    <IoCheckmarkCircle className="size-4" /> Gemini AI automatically creates lead &amp; schedules visit
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== WHY VISTARA AI ===================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Built for Modern Real Estate Buyers
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Experience transparency, speed, and comfort when finding your next property.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {WHY_VISTARA.map((w, idx) => (
            <div
              key={idx}
              className="card-elevated flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:border-primary/40"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <w.icon className="size-6" />
              </span>
              <h3 className="mt-4 text-base font-bold text-foreground">{w.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== BOTTOM CTA BANNER ===================== */}
      <section className="bg-gradient-to-r from-primary via-indigo-700 to-navy text-white py-14">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to find your dream property in Maharashtra?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-white/80 max-w-xl mx-auto">
            Browse our verified inventory or connect instantly with our AI assistant for pricing and floor plans.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="h-11 rounded-xl px-6 bg-white text-navy font-bold hover:bg-white/90 shadow-lg"
            >
              <Link to="/properties">Browse All Properties</Link>
            </Button>
            <Button
              onClick={handleDemoCall}
              variant="outline"
              className="h-11 rounded-xl px-6 border-white/40 bg-white/10 text-white hover:bg-white/20 font-semibold gap-2"
            >
              <IoMicOutline className="size-4" />
              <span>Talk to Vistara AI</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

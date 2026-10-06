import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  IoMenu,
  IoClose,
  IoMicOutline,
  IoShieldCheckmarkOutline,
  IoBusinessOutline,
  IoLocationOutline,
  IoLockClosedOutline,
  IoArrowForward,
  IoSparklesOutline,
  IoCallOutline,
} from "react-icons/io5";
import logo from "@/assets/logo-mark.png";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useAuth } from "@/features/auth/authContext";
import { useAssistant } from "@/components/voice/AssistantFlow";
import PartnerModal from "@/components/modals/PartnerModal";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/properties", label: "Properties" },
  { to: "/developers", label: "Developers" },
  { to: "/locations", label: "Locations" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Brand({ light = false, className }) {
  return (
    <Link to="/" className={cn("flex items-center gap-3 group select-none", className)} aria-label="Vistara AI home">
      <div className="relative flex size-10 items-center justify-center rounded-xl bg-primary text-white p-1.5 shadow-sm transition-transform duration-300 group-hover:scale-105 border border-border/40">
        <img src={logo} alt="" className="size-full object-contain filter brightness-110" />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className={cn("text-lg font-black tracking-tight", light ? "text-white" : "text-foreground")}>
            Vistara <span className="text-accent font-bold">AI</span>
          </span>
        </div>
        <span
          className={cn(
            "hidden text-[10px] font-semibold uppercase tracking-wider xl:block",
            light ? "text-slate-400" : "text-muted-foreground",
          )}
        >
          Where Real Estate Meets AI
        </span>
      </div>
    </Link>
  );
}

function Navbar({ onOpenPartner }) {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const assistant = useAssistant();

  const handleVoiceAssistant = () => {
    assistant?.open({ mode: "INBOUND" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-all",
                  isActive
                    ? "bg-secondary text-foreground shadow-2xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Action Right */}
        <div className="hidden lg:flex items-center gap-2.5">
          {/* Marathi Voice AI Status Pill */}
          <button
            type="button"
            onClick={handleVoiceAssistant}
            title="Launch Marathi Bilingual AI Voice Assistant"
            className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent/20 transition-all cursor-pointer shadow-2xs"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            <IoMicOutline className="size-3.5 text-accent" />
            <span className="text-[11px] font-medium">Talk to AI</span>
          </button>

          {/* List Property / Partner Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenPartner}
            className="hidden xl:inline-flex rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            List Property
          </Button>

          {/* Staff Login / Dashboard CTA */}
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-lg text-xs font-semibold gap-1.5 border-border shadow-2xs hover:bg-muted"
          >
            <Link to={isAuthenticated ? "/dashboard" : "/login"}>
              <IoLockClosedOutline className="size-3.5 text-muted-foreground" />
              <span>{isAuthenticated ? "Dashboard" : "Staff Portal"}</span>
            </Link>
          </Button>

          {/* Theme Toggle */}
          <ThemeToggle className="ml-0.5" />
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={handleVoiceAssistant}
            aria-label="Talk to Voice AI"
            className="rounded-lg p-2 text-accent hover:bg-muted transition-colors cursor-pointer"
          >
            <IoMicOutline className="size-5" />
          </button>
          <button
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <IoClose className="size-6" /> : <IoMenu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {open && (
        <nav
          className="space-y-2 border-t border-border bg-background/98 px-5 py-5 backdrop-blur-xl lg:hidden shadow-xl animate-in slide-in-from-top-2 duration-200"
          aria-label="Mobile navigation"
        >
          <div className="space-y-1">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-muted text-foreground"
            >
              Home
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-muted text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-border space-y-2.5">
            <Button
              onClick={() => {
                setOpen(false);
                handleVoiceAssistant();
              }}
              className="w-full h-11 rounded-xl font-semibold text-xs gap-2 bg-primary text-primary-foreground shadow-sm"
            >
              <IoMicOutline className="size-4 text-accent" />
              <span>Start Marathi Voice Assistant</span>
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                onOpenPartner();
              }}
              className="w-full h-11 rounded-xl font-semibold text-xs gap-2"
            >
              <IoBusinessOutline className="size-4" />
              <span>List Property / Partner With Us</span>
            </Button>

            <div className="flex items-center justify-between pt-1">
              <Link
                to={isAuthenticated ? "/dashboard" : "/login"}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-semibold text-foreground bg-secondary flex-1 mr-3"
              >
                <span>{isAuthenticated ? "Open Dashboard" : "Staff Portal Login"}</span>
                <IoArrowForward className="size-3.5 text-muted-foreground" />
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer({ onOpenPartner }) {
  const assistant = useAssistant();
  const currentYear = new Date().getFullYear();

  const handleVoiceAssistant = () => {
    assistant?.open({ mode: "INBOUND" });
  };

  const banks = [
    { name: "State Bank of India", code: "SBI" },
    { name: "HDFC Bank", code: "HDFC" },
    { name: "ICICI Bank", code: "ICICI" },
    { name: "Axis Bank", code: "AXIS" },
    { name: "Bank of Baroda", code: "BOB" },
    { name: "Bank of Maharashtra", code: "BOM" },
  ];

  return (
    <footer className="mt-20 border-t border-border bg-transparent text-foreground">
      {/* ── Approved Home Loan Partners Strip (Balanced Responsive Grid) ── */}
      <div className="border-b border-border py-6 bg-transparent">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Approved Institutional Banking &amp; Home Loan Partners
                </p>
              </div>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                Pre-approved lending relationships with up to 90% funding assistance, special developer interest rates, and direct PMAY 2.0 subsidy guidance.
              </p>
            </div>
          </div>

          {/* Symmetrical 6-Column Banking Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {banks.map((bank) => (
              <div
                key={bank.name}
                className="group flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-transparent hover:bg-muted/40 px-3 py-2.5 text-xs font-semibold text-foreground transition-all"
              >
                <IoBusinessOutline className="size-3.5 text-accent shrink-0 transition-colors" />
                <span className="truncate">{bank.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Footer Directory ── */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 bg-transparent">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Corporate Mission (Col 1: 5 cols) */}
          <div className="space-y-5 lg:col-span-5">
            <Brand />
            <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
              Vistara AI is Maharashtra's premier AI-powered real estate discovery and voice platform.
              Connecting verified buyers, investors, and elite developers across the state through verified RERA intelligence and conversational Marathi-English AI.
            </p>

            {/* 3-Card Compliance Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-xl border border-border/80 bg-transparent p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                  <IoShieldCheckmarkOutline className="size-3.5 shrink-0" />
                  <span>100% MahaRERA</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight">Direct verified site documentation</p>
              </div>

              <div className="rounded-xl border border-border/80 bg-transparent p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-bold text-xs">
                  <IoBusinessOutline className="size-3.5 shrink-0" />
                  <span>Zero Brokerage</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight">Direct developer quote transparency</p>
              </div>

              <div className="rounded-xl border border-border/80 bg-transparent p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400 font-bold text-xs">
                  <IoMicOutline className="size-3.5 shrink-0" />
                  <span>Bilingual AI</span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight">Marathi &amp; English real-time voice</p>
              </div>
            </div>

            {/* Regional Presence */}
            <div className="pt-3 text-[11px] text-muted-foreground border-t border-border space-y-1.5">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <IoLocationOutline className="size-3.5 text-accent" />
                <span>Regional Headquarters &amp; Operations</span>
              </p>
              <p className="text-muted-foreground">Baramati: Near Vidya Pratishthan College, Baramati, Pune, Maharashtra 413133</p>
            </div>
          </div>

          {/* Spacer (1 col) */}
          <div className="hidden lg:block lg:col-span-1" />

          {/* Explore Properties (Col 2: 2 cols) */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Properties</h3>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link to="/properties" className="hover:text-foreground transition-colors">
                  All Residential Projects
                </Link>
              </li>
              <li>
                <Link to="/properties?configuration=1+BHK" className="hover:text-foreground transition-colors">
                  1 BHK Affordable Homes
                </Link>
              </li>
              <li>
                <Link to="/properties?configuration=2+BHK" className="hover:text-foreground transition-colors">
                  2 BHK Premium Flats
                </Link>
              </li>
              <li>
                <Link to="/properties?configuration=3+BHK" className="hover:text-foreground transition-colors">
                  3 BHK Luxury Homes
                </Link>
              </li>
              <li>
                <Link to="/properties?configuration=4+BHK" className="hover:text-foreground transition-colors">
                  Penthouses &amp; Signature Villas
                </Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-foreground transition-colors">
                  Ready-to-Move OC Homes
                </Link>
              </li>
            </ul>
          </div>

          {/* Regional Hubs (Col 3: 2 cols) */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Prime Locations</h3>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link to="/locations/pune" className="hover:text-foreground transition-colors">
                  Pune (Baner, Kharadi)
                </Link>
              </li>
              <li>
                <Link to="/locations/mumbai" className="hover:text-foreground transition-colors">
                  Mumbai (Bandra, Mulund)
                </Link>
              </li>
              <li>
                <Link to="/locations/baramati" className="hover:text-foreground transition-colors">
                  Baramati (MIDC Corridor)
                </Link>
              </li>
              <li>
                <Link to="/locations/nashik" className="hover:text-foreground transition-colors">
                  Nashik (Gangapur Road)
                </Link>
              </li>
              <li>
                <Link to="/locations" className="hover:text-foreground transition-colors">
                  Explore All Micro-Markets
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & AI Concierge (Col 4: 2 cols) */}
          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Company &amp; Portals</h3>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link to="/about" className="hover:text-foreground transition-colors">
                  About Vistara AI
                </Link>
              </li>
              <li>
                <Link to="/developers" className="hover:text-foreground transition-colors">
                  Verified Developer Network
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPartner}
                  className="hover:text-foreground transition-colors text-left cursor-pointer"
                >
                  List Your Property
                </button>
              </li>
              <li>
                <Link to="/contact" className="hover:text-foreground transition-colors">
                  Corporate Offices &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-foreground transition-colors font-medium">
                  Staff &amp; Executive Portal
                </Link>
              </li>
            </ul>

            {/* AI Voice Engine Callout Card */}
            <div className="rounded-2xl border border-border/80 bg-transparent p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <span>Voice AI Concierge</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-tight">
                Native Marathi &amp; English voice streaming powered by Google Gemini.
              </p>
              <button
                type="button"
                onClick={handleVoiceAssistant}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-transparent hover:bg-muted/50 text-foreground text-xs font-semibold py-2 transition-colors cursor-pointer border border-border"
              >
                <IoMicOutline className="size-3.5 text-accent" />
                <span>Talk to AI</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Bottom Legal & Attribution Bar ── */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row text-xs text-muted-foreground">
          <p>© {currentYear} Vistara AI. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-1 text-xs">
            Powered by
            <a
              href="https://itsvcode.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-foreground transition-colors hover:text-accent decoration-accent/50 text-[11px]"
            >
              VCODE.DEV
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  const [partnerOpen, setPartnerOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar onOpenPartner={() => setPartnerOpen(true)} />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer onOpenPartner={() => setPartnerOpen(true)} />
      <PartnerModal open={partnerOpen} onOpenChange={setPartnerOpen} />
    </div>
  );
}

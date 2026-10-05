import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  IoMenu,
  IoClose,
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoCallOutline,
  IoLogoGithub,
  IoLocationOutline,
  IoLockClosedOutline,
  IoArrowForward,
} from "react-icons/io5";
import logo from "@/assets/logo-mark.png";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useAuth } from "@/features/auth/authContext";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/properties", label: "Properties" },
];

export function Brand({ light = false, className }) {
  return (
    <Link to="/" className={cn("flex items-center gap-3 group select-none", className)} aria-label="Vistara AI home">
      <div className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary via-indigo-600 to-cyan-400 p-1.5 shadow-md shadow-primary/20 transition-transform group-hover:scale-105">
        <img src={logo} alt="" className="size-full object-contain filter brightness-110" />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className={cn("text-lg font-black tracking-tight", light ? "text-white" : "text-foreground")}>
            Vistara<span className="text-primary font-bold">.ai</span>
          </span>
        </div>
        <span
          className={cn(
            "hidden text-[10px] font-semibold uppercase tracking-wider sm:block",
            light ? "text-slate-300" : "text-muted-foreground",
          )}
        >
          Where Real Estate Meets AI
        </span>
      </div>
    </Link>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              {l.label}
            </NavLink>
          ))}

          {/* AI Voice Badge */}
          <div className="ml-2 hidden lg:flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-cyan-500" />
            </span>
            <span>Marathi Voice AI Live</span>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle className="ml-2" />

          {/* Staff Login / Dashboard CTA */}
          <Button asChild variant="outline" size="sm" className="ml-2 rounded-xl font-semibold gap-1.5 border-border shadow-2xs hover:bg-muted">
            <Link to={isAuthenticated ? "/dashboard" : "/login"}>
              <IoLockClosedOutline className="size-3.5 text-muted-foreground" />
              <span>{isAuthenticated ? "Dashboard" : "Staff Portal"}</span>
            </Link>
          </Button>
        </nav>

        {/* Mobile menu toggle */}
        <button
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden cursor-pointer"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <IoClose className="size-6" /> : <IoMenu className="size-6" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {open && (
        <nav className="space-y-1.5 border-t border-border bg-background/95 px-4 py-4 backdrop-blur-md md:hidden shadow-xl" aria-label="Mobile navigation">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              {l.label}
            </Link>
          ))}

          <div className="pt-2 border-t border-border flex items-center justify-between">
            <Link
              to={isAuthenticated ? "/dashboard" : "/login"}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl px-4 py-2 text-sm font-semibold text-primary bg-primary/10 flex-1 mr-2"
            >
              <span>{isAuthenticated ? "Dashboard" : "Staff Portal Login"}</span>
              <IoArrowForward className="size-4" />
            </Link>
            <ThemeToggle />
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-800 bg-[#070D24] text-white">
      {/* Approved Bank Partners Strip */}
      <div className="border-b border-white/10 bg-slate-900/60 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row text-center sm:text-left">
            <div className="space-y-0.5">
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Approved Home Loan Partners
              </p>
              <p className="text-xs text-slate-300">
                Competitive interest rates, up to 90% loan funding, and direct PMAY 2.0 subsidy assistance.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Bank of Baroda"].map((bank) => (
                <span
                  key={bank}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200"
                >
                  {bank}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Col */}
          <div className="space-y-4 lg:col-span-1">
            <Brand light />
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
              Vistara AI is an enterprise real estate voice platform connecting home buyers with verified builders
              through low-latency Marathi, Hindi, and English voice assistants.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                मराठी AI
              </span>
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                हिंदी AI
              </span>
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                English AI
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Explore Properties</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link to="/properties" className="hover:text-cyan-300 transition-colors">
                  All Residential Projects
                </Link>
              </li>
              <li>
                <Link to="/properties?configuration=2+BHK" className="hover:text-cyan-300 transition-colors">
                  2 BHK Apartments
                </Link>
              </li>
              <li>
                <Link to="/properties?configuration=3+BHK" className="hover:text-cyan-300 transition-colors">
                  3 BHK Luxury Homes
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-cyan-300 transition-colors">
                  Staff &amp; Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Real Estate AI Assistant */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Conversational Voice AI</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Powered by Google Gemini 2.5 Flash and real-time audio streaming. Built for natural interruption (barge-in),
              authentic Marathi dialect understanding, and verified property information.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <IoShieldCheckmarkOutline className="size-4" />
              <span>100% Anti-hallucination verified data</span>
            </div>
          </div>

          {/* Compliance & Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">MahaRERA &amp; Compliance</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              All project specifications, amenities, and floor configurations are sourced directly from verified developer
              RERA filings in Maharashtra.
            </p>
            <p className="text-[11px] text-slate-400">
              Headquarters: Pune / Baramati, Maharashtra, India.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Vistara AI. Where Real Estate Meets AI. All rights reserved.</p>
          <p className="font-medium text-slate-400">
            Powered by{" "}
            <a
              href="https://itsvcode.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-white transition-colors hover:text-cyan-300 underline underline-offset-4 decoration-cyan-400/50"
            >
              VCODE.DEV
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary selection:text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

import { Link } from "react-router-dom";
import {
  IoShieldCheckmarkOutline,
  IoSparklesOutline,
  IoLanguageOutline,
  IoCheckmarkCircle,
  IoDocumentTextOutline,
  IoBusinessOutline,
  IoLocationOutline,
  IoArrowForward,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";

const VALUES = [
  {
    title: "MahaRERA Absolute Truth",
    desc: "Every flat specification, carpet area measurement, and possession timeline on Vistara is sourced directly from developer RERA filings. Zero fabricated numbers.",
  },
  {
    title: "Linguistic Inclusion",
    desc: "Home buying is an emotional, generational decision. We empower buyers across Maharashtra to communicate naturally in their native Marathi dialect without intimidation.",
  },
  {
    title: "Zero Brokerage Friction",
    desc: "We connect serious buyers directly with authorized on-site developer teams, eliminating middlemen markups, unsolicited cold calls, and predatory spam.",
  },
  {
    title: "AI That Understands Context",
    desc: "Our Google Gemini voice engine strictly adheres to verified site documents, politely declaring when information is unverified rather than hallucinating answers.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      {/* Hero Editorial Header */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
          <IoSparklesOutline className="size-3.5" /> Where Real Estate Meets AI
        </div>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground leading-[1.15]">
          Built to make Indian property discovery transparent, dignified, and conversational.
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Vistara AI was founded in Maharashtra to solve the single biggest frustration in Indian real estate:
          the gap between what brokers promise and what developers have actually built and filed under MahaRERA.
        </p>
      </div>

      {/* The Problem & The Solution Grid */}
      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-destructive">The Problem We Saw</span>
          <h2 className="text-2xl font-bold text-foreground">Fragmented Portals &amp; Unending Broker Spam</h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Prospective home buyers in Maharashtra typically fill a form on generic property classifieds, only to receive 25 aggressive cold calls from third-party agents pushing unverified properties. Pricing is intentionally concealed, possession dates are inflated, and non-English speakers face unnecessary friction.
          </p>
        </div>

        <div className="rounded-3xl border border-accent/30 bg-accent/5 p-8 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-accent">The Vistara Solution</span>
          <h2 className="text-2xl font-bold text-foreground">Direct Developer Ground &amp; Bilingual Voice AI</h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Vistara AI establishes direct API integrations with authorized developers. Our conversational AI assistant answers complex questions out loud in Marathi, Marathi-English mixed speech, and Hindi, verifying prices against real filings and scheduling instant site-visit passes.
          </p>
        </div>
      </div>

      {/* Core Values Section */}
      <div className="space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-accent">Our Architectural Tenets</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">What Guides Every Line of Code</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-2">
              <IoCheckmarkCircle className="size-5 text-accent" />
              <h3 className="text-sm font-bold text-foreground">{v.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Technology Stack Strip */}
      <div className="rounded-3xl border border-border bg-[#0B0F19] text-white p-8 sm:p-12 space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">Enterprise Architecture</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Google Gemini &amp; Real-Time Voice Transport</h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Behind Vistara's seamless natural conversations is low-latency streaming infrastructure. Our backend feeds verified RERA configurations into Gemini Live sessions, enabling natural user interruption (barge-in), automatic lead qualification scoring, and direct CRM handoff.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-4 border-t border-white/10 text-xs">
          <div>
            <p className="text-lg font-black text-white">&lt; 800ms</p>
            <p className="text-slate-400 text-[11px] mt-0.5">Voice Latency Target</p>
          </div>
          <div>
            <p className="text-lg font-black text-accent">मराठी + EN</p>
            <p className="text-slate-400 text-[11px] mt-0.5">Bilingual Dialect Support</p>
          </div>
          <div>
            <p className="text-lg font-black text-emerald-400">100%</p>
            <p className="text-slate-400 text-[11px] mt-0.5">Zero Hallucination Grounding</p>
          </div>
          <div>
            <p className="text-lg font-black text-white">Bank Ready</p>
            <p className="text-slate-400 text-[11px] mt-0.5">SBI, HDFC &amp; ICICI Linked</p>
          </div>
        </div>
      </div>

      {/* CTA Bottom */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border pt-8">
        <div>
          <h3 className="text-lg font-bold text-foreground">Explore Our Verified Developments</h3>
          <p className="text-xs text-muted-foreground">Find homes in Pune, Mumbai, Baramati, and beyond.</p>
        </div>
        <Button asChild className="rounded-xl px-6 h-11 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90">
          <Link to="/properties">Browse Properties</Link>
        </Button>
      </div>
    </div>
  );
}

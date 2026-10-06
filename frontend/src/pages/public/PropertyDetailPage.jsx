import { useState, useEffect } from "react";
import { useAsync } from "@/hooks/useAsync";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  IoLocationOutline,
  IoCheckmarkCircle,
  IoMicOutline,
  IoCallOutline,
  IoArrowBack,
  IoBusinessOutline,
  IoDocumentOutline,
  IoShieldCheckmarkOutline,
  IoSparklesOutline,
  IoCalendarOutline,
  IoLayersOutline,
  IoHomeOutline,
  IoChevronForward,
  IoChevronBack,
  IoChevronUp,
  IoChevronDown,
  IoShareSocialOutline,
  IoHeartOutline,
  IoHeart,
  IoImagesOutline,
  IoTimeOutline,
  IoCarSportOutline,
  IoCompassOutline,
  IoCashOutline,
  IoCheckmarkDoneOutline,
  IoArrowForward,
  IoPlay,
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TextField, TextAreaField, SelectField } from "@/components/form/Field";
import { EmptyState, ErrorState, PageLoader, Pill, apiError, formatInr } from "@/components/reusables";
import { useAssistant } from "@/components/voice/AssistantFlow";
import PhotoLightbox from "@/components/modals/PhotoLightbox";
import { propertyService } from "@/services/property.service";
import { leadService } from "@/services/lead.service";
import { aiService } from "@/services/ai.service";
import { cn } from "@/lib/utils";

const phoneOk = (v) => /^(\+?91[\s-]?)?0?[6-9]\d{4}[\s-]?\d{5}$/.test(v) || /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, ""));
const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  phone: z.string().trim().refine(phoneOk, "Enter a valid 10-digit mobile number"),
  email: z.string().trim().email("Enter a valid email").or(z.literal("")),
  gender: z.enum(["Male", "Female", "Other", "Not Specified"]),
  language: z.enum(["mr", "hi", "en"]),
  configuration: z.string().optional(),
  budget: z.string().max(60).optional(),
  purpose: z.enum(["Self Use", "Investment", "Not Disclosed"]),
  preferredContactTime: z.string().max(60).optional(),
  preferredVisitDate: z.string().optional(),
  message: z.string().max(1000).optional(),
});

function EnquiryDialog({ open, onOpenChange, isVisit = false, ...rest }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg rounded-2xl p-6 border-border bg-card" data-testid="enquiry-dialog">
        <EnquiryBody onOpenChange={onOpenChange} isVisit={isVisit} {...rest} />
      </DialogContent>
    </Dialog>
  );
}

function EnquiryBody({ onOpenChange, property, defaultConfig, onAssistant, voiceAvailable, isVisit }) {
  const [done, setDone] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      gender: "Not Specified",
      language: "mr",
      configuration: defaultConfig || "",
      budget: "",
      purpose: "Not Disclosed",
      preferredContactTime: "Morning (9 AM - 12 PM)",
      preferredVisitDate: "",
      message: isVisit ? "I would like to schedule an in-person site visit." : "",
    },
  });

  const onSubmit = async (values) => {
    try {
      const { data } = await leadService.submitInquiry({ ...values, propertyId: property._id });
      setDone({ lead: data.data.lead, leadToken: data.data.leadToken });
    } catch (err) {
      toast.error(apiError(err, "We couldn't submit your inquiry. Please try again."));
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
          {isVisit ? "Schedule Private Site Visit" : "Direct Developer Inquiry"}
        </DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground">
          {property.siteName} • {property.city}, Maharashtra • 100% Direct Developer Connect
        </DialogDescription>
      </DialogHeader>

      {done ? (
        <div className="space-y-4 py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
            <IoCheckmarkDoneOutline className="size-8" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Inquiry Received!</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Thank you, <span className="font-semibold text-foreground">{done.lead.name}</span>. An executive from the verified development team will connect with you shortly.
          </p>

          {voiceAvailable && (
            <div className="mt-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-left">
              <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <IoSparklesOutline className="text-cyan-500" /> Want instant answers right now?
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Speak directly with our bilingual AI assistant in Marathi or English about pricing, parking, and legal approvals.
              </p>
              <Button
                type="button"
                className="mt-3 w-full rounded-xl bg-cyan-500 text-slate-950 hover:bg-cyan-400 text-xs font-bold gap-2"
                onClick={() => {
                  onOpenChange(false);
                  onAssistant("INBOUND", done);
                }}
              >
                <IoMicOutline className="size-4" />
                <span>Talk to AI Assistant Now</span>
              </Button>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            className="w-full rounded-xl text-xs font-semibold"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <TextField
            label="Full Name"
            required
            placeholder="e.g. Rahul Patil"
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField
              label="Mobile Number"
              required
              placeholder="e.g. 9820012345"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <TextField
              label="Email (Optional)"
              type="email"
              placeholder="name@example.com"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              label="Preferred Language"
              error={errors.language?.message}
              {...register("language")}
            >
              <option value="mr">Marathi (मराठी)</option>
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
            </SelectField>

            <SelectField
              label="Interested Configuration"
              error={errors.configuration?.message}
              {...register("configuration")}
            >
              <option value="">Any Configuration</option>
              {(property.configurations || []).map((c) => (
                <option key={c.type} value={c.type}>
                  {c.type} {c.priceDisplay ? `(${c.priceDisplay})` : ""}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              label="Buying Purpose"
              error={errors.purpose?.message}
              {...register("purpose")}
            >
              <option value="Self Use">Self Use / Family Home</option>
              <option value="Investment">Investment / Rental Yield</option>
              <option value="Not Disclosed">Exploring Options</option>
            </SelectField>

            <SelectField
              label="Preferred Contact Time"
              error={errors.preferredContactTime?.message}
              {...register("preferredContactTime")}
            >
              <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
              <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
              <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
              <option value="Anytime">Anytime during business hours</option>
            </SelectField>
          </div>

          {isVisit && (
            <TextField
              label="Preferred Site Visit Date"
              type="date"
              error={errors.preferredVisitDate?.message}
              {...register("preferredVisitDate")}
            />
          )}

          <TextAreaField
            label="Specific Requirements / Questions"
            rows={3}
            placeholder="e.g. Inquiring about east-facing units on higher floors and SBI loan terms..."
            error={errors.message?.message}
            {...register("message")}
          />

          <div className="pt-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold h-11"
            >
              {isSubmitting ? "Submitting Inquiry..." : isVisit ? "Confirm Site Visit Request" : "Submit Direct Inquiry"}
            </Button>
          </div>
        </form>
      )}
    </>
  );
}

function Gallery({ images = [], name, onOpenLightbox }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failed, setFailed] = useState({});

  const validImages = images.filter((img) => !failed[img]);

  if (!validImages.length) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-muted text-muted-foreground border border-border">
        <IoBusinessOutline className="size-14 opacity-30" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Primary Hero Image */}
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-muted shadow-xs group">
        <img
          src={validImages[Math.min(activeIdx, validImages.length - 1)]}
          alt={`${name} photo ${activeIdx + 1}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const bad = e.currentTarget.getAttribute("src");
            setFailed((f) => ({ ...f, [bad]: true }));
          }}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-102"
        />

        {/* View All Photos Button */}
        <button
          type="button"
          onClick={() => onOpenLightbox(activeIdx)}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-black/90 transition-all cursor-pointer border border-white/20"
        >
          <IoImagesOutline className="size-3.5 text-cyan-400" />
          <span>View all {validImages.length} photos</span>
        </button>
      </div>

      {/* Supporting Thumbnails Strip */}
      {validImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {validImages.map((src, idx) => (
            <button
              key={src}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Show photo ${idx + 1}`}
              aria-current={idx === activeIdx}
              className={cn(
                "h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer shadow-2xs",
                idx === activeIdx
                  ? "border-primary ring-2 ring-primary/30 opacity-100 scale-102"
                  : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <img src={src} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PropertyDetailPage() {
  const { id } = useParams();
  const assistant = useAssistant();
  const voice = useAsync(() => aiService.getStatus().then((r) => !!r.data?.data?.voiceAvailable).catch(() => false), []);
  const voiceAvailable = !!voice.data;

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [isVisitMode, setIsVisitMode] = useState(false);
  const [enquiryConfig, setEnquiryConfig] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const load = useAsync(() => propertyService.getPropertyById(id).then((r) => r.data.data.property || r.data.data), [id]);
  const property = load.data;

  if (load.loading)
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <PageLoader message="Loading property overview and verified floor plans..." />
      </div>
    );

  if (load.error || !property)
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={load.error || "Property not found."} onRetry={load.reload} />
      </div>
    );

  const openAssistant = (mode, lead) =>
    assistant.open({ property, mode, ...(lead ? { leadToken: lead.leadToken, lead: lead.lead } : {}) });

  const openEnquiry = (cfg = "", visit = false) => {
    setEnquiryConfig(cfg);
    setIsVisitMode(visit);
    setEnquiryOpen(true);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${property.siteName} - Vistara AI`,
        text: `Check out ${property.siteName} in ${property.city}, Maharashtra`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    }
  };

  const handleOpenLightbox = (index = 0) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Image Gallery Slides
  const defaultFallbackImage = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=85";
  const propertyImages = (property.images && property.images.length > 0)
    ? property.images
    : [defaultFallbackImage];
  const totalSlides = propertyImages.length;
  const currentImage = propertyImages[activeSlide % totalSlides];

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  // Derive 2-line dramatic headline matching reference image layout ("ENDLESS DISCOVERY")
  const getDisplayHeadlines = () => {
    if (property.tagline) {
      const parts = property.tagline.trim().split(/\s+/);
      if (parts.length >= 4) {
        const mid = Math.ceil(parts.length / 2);
        return [parts.slice(0, mid).join(" "), parts.slice(mid).join(" ")];
      }
      if (parts.length === 2 || parts.length === 3) {
        return [parts[0], parts.slice(1).join(" ")];
      }
      return [property.tagline, "EXPERIENCE"];
    }
    // Default fallback matching reference image
    return ["ENDLESS", "DISCOVERY"];
  };

  const [headlineTop, headlineBottom] = getDisplayHeadlines();

  return (
    <div className="mx-auto max-w-[1536px] px-3 sm:px-6 lg:px-8 py-3 pb-32 lg:pb-20">
      {/* ========================================================================= */}
      {/* 1. CINEMATIC LUXURY ARCHITECTURAL HERO (FAITHFULLY MATCHING UPLOADED IMAGE) */}
      {/* ========================================================================= */}
      <section className="relative min-h-[88vh] lg:min-h-[94vh] w-full rounded-2xl lg:rounded-[2rem] overflow-hidden bg-slate-950 text-white shadow-2xl flex flex-col justify-between p-6 sm:p-10 lg:p-14 mb-12 border border-slate-800">
        {/* Full-bleed Architectural Photographic Background */}
        <div className="absolute inset-0 z-0">
          <img
            key={currentImage}
            src={currentImage}
            alt={property.siteName}
            className="size-full object-cover object-center transition-all duration-700 ease-out scale-102"
          />
          {/* Moody Atmospheric Layered Vignette Overlays matching uploaded reference */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-black/60" />
          <div className="absolute inset-0 bg-black/20 backdrop-brightness-95" />
        </div>

        {/* --- Top Context & Action Bar inside Hero (Clean Responsive Header) --- */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          {/* Left Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs">
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-white transition-all cursor-pointer border border-white/15 shadow-xs"
            >
              <IoArrowBack className="size-3.5" />
              <span>All Properties</span>
            </Link>
            <span className="text-white/30 hidden sm:inline">/</span>
            <span className="text-white/70 hidden sm:inline font-medium">{property.city}</span>
            <span className="text-white/30 hidden md:inline">/</span>
            <span className="font-semibold text-white truncate max-w-[160px] md:max-w-xs hidden md:inline">
              {property.siteName}
            </span>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {property.reraNumber && (
              <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-mono font-medium text-cyan-300 border border-white/15">
                MahaRERA: {property.reraNumber}
              </span>
            )}
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share property"
              className="flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white/90 border border-white/15 transition-all cursor-pointer shadow-xs"
            >
              <IoShareSocialOutline className="size-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSaved(!saved);
                toast.success(saved ? "Removed from saved properties" : "Saved to your list");
              }}
              aria-label="Save property"
              className="flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-white/90 border border-white/15 transition-all cursor-pointer shadow-xs"
            >
              {saved ? <IoHeart className="size-3.5 text-red-400" /> : <IoHeartOutline className="size-3.5" />}
              <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>

        {/* --- Main Middle Content Grid: Left Display Typography & Right Floating Card + Slider --- */}
        <div className="relative z-10 grid gap-8 lg:grid-cols-12 items-center my-auto py-8 lg:py-12">
          {/* Left Hero Column: Massive Headline, Circular AI Trigger, and Primary Cyan CTA */}
          <div className="lg:col-span-7 space-y-6 max-w-2xl">
            {/* Small Eyebrow Label */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-white/70">
                {property.siteName}
              </span>
              <span className="h-1 w-1 rounded-full bg-white/40" />
              <span className="text-[11px] font-mono tracking-wider text-cyan-400">
                VERIFIED ARCHITECTURE
              </span>
            </div>

            {/* Refined Bold Headline (Matching "ENDLESS DISCOVERY") */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[1.05] text-white drop-shadow-md">
              <span>{headlineTop}</span>
              <br />
              <span>{headlineBottom}</span>
            </h1>

            {/* Circular Voice Action Button (Matching the circular "( > ) WATCH MOVIE" in reference) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => openAssistant("INBOUND")}
                className="group inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-white hover:text-cyan-300 transition-all cursor-pointer"
              >
                <span className="relative flex size-10 sm:size-11 items-center justify-center rounded-full border border-white/40 bg-white/5 backdrop-blur-md transition-all group-hover:border-cyan-400 group-hover:bg-cyan-500/10 group-hover:scale-105 shadow-xl">
                  {voiceAvailable ? (
                    <IoMicOutline className="size-4 text-white group-hover:text-cyan-300 transition-colors" />
                  ) : (
                    <IoPlay className="size-3.5 ml-0.5 text-white group-hover:text-cyan-300 transition-colors" />
                  )}
                  <span className="absolute inset-0 rounded-full border border-cyan-400/40 animate-ping opacity-30" />
                </span>
                <span className="drop-shadow-sm text-[11px] font-semibold tracking-wider">
                  {voiceAvailable ? "SPEAK TO AI CONCIERGE" : "EXPLORE VIRTUAL OVERVIEW"}
                </span>
              </button>
            </div>

            {/* Cyan Accent Button (Matching the Cyan rectangular button in the reference image) */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openEnquiry("", true)}
                className="inline-flex items-center gap-2 rounded-md bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-5 py-2.5 text-[11px] font-black uppercase tracking-wider shadow-lg shadow-cyan-400/20 hover:shadow-cyan-400/40 hover:scale-102 active:scale-98 transition-all cursor-pointer"
              >
                <span>SCHEDULE SITE VISIT</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("configurations-section")}
                className="inline-flex items-center gap-2 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md transition-all cursor-pointer"
              >
                <span>EXPLORE UNITS</span>
                <IoArrowForward className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Right Hero Column: Frosted Glass Overlay Card & Slider Navigation */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-start lg:justify-end gap-4 sm:gap-6 lg:gap-8 w-full">
            {/* Frosted Glass Information Card */}
            <div className="rounded-xl bg-black/60 dark:bg-black/70 backdrop-blur-xl border border-white/15 p-5 sm:p-6 max-w-md lg:max-w-sm w-full space-y-3 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white truncate max-w-[200px]">
                  {property.siteName}
                </h4>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider shrink-0">
                  {property.city}
                </span>
              </div>

              <p className="text-xs text-white/70 leading-relaxed line-clamp-3 sm:line-clamp-4">
                {property.description ||
                  `${property.siteName} represents an elevated benchmark in verified residential planning, combining panoramic vistas, sustainable materials, and private living comfort in ${property.city}.`}
              </p>

              <div className="pt-2 flex items-center justify-between text-[11px] text-white/60">
                <span className="truncate max-w-[150px] sm:max-w-[180px]">{property.address}</span>

                {/* Mobile Slide Controls inside Card (< sm screens) */}
                <div className="flex items-center gap-2 sm:hidden">
                  <span className="font-mono text-[10px] text-cyan-400">
                    {String(activeSlide + 1).padStart(2, "0")} / {String(totalSlides).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="Previous photo"
                      className="size-6 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
                    >
                      <IoChevronBack className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next photo"
                      className="size-6 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
                    >
                      <IoChevronForward className="size-3" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenLightbox(activeSlide)}
                  className="hidden sm:inline-flex text-cyan-400 hover:text-white font-semibold transition-colors items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Full View</span>
                  <IoImagesOutline className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Vertical Slide Indicator & Track (Visible on sm+ screens) */}
            <div className="hidden sm:flex flex-col items-center gap-3 text-xs font-mono font-bold text-white/80 select-none shrink-0">
              <span className="text-cyan-400">
                {String(activeSlide + 1).padStart(2, "0")}
              </span>

              {/* Vertical Progress Bar */}
              <div className="h-20 sm:h-24 w-0.5 bg-white/20 relative rounded-full overflow-hidden">
                <div
                  className="absolute top-0 w-full bg-cyan-400 transition-all duration-300"
                  style={{ height: `${((activeSlide + 1) / totalSlides) * 100}%` }}
                />
              </div>

              <span className="text-white/40">
                {String(totalSlides).padStart(2, "0")}
              </span>

              {/* Up / Down Navigation Controls */}
              <div className="flex flex-col gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous photo"
                  className="size-7 rounded-full bg-white/10 hover:bg-white/25 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-all active:scale-90"
                >
                  <IoChevronUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next photo"
                  className="size-7 rounded-full bg-white/10 hover:bg-white/25 border border-white/15 flex items-center justify-center text-white cursor-pointer transition-all active:scale-90"
                >
                  <IoChevronDown className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* --- Bottom Footer Bar inside Hero: Metrics & Tags Strip --- */}
        <div className="relative z-10 pt-4 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Bottom Left Minimalist Tags */}
          <div className="flex items-center gap-4 text-xs font-mono uppercase tracking-wider text-white/60">
            <button
              type="button"
              onClick={() => scrollToSection("configurations-section")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              PRICING
            </button>
            <span className="text-white/20">•</span>
            <button
              type="button"
              onClick={() => scrollToSection("amenities-section")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              AMENITIES
            </button>
            <span className="text-white/20">•</span>
            <button
              type="button"
              onClick={() => scrollToSection("loans-section")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              FINANCE
            </button>
          </div>

          {/* Bottom Right Three Bold Metrics (Responsive 3-Col Grid on Phones) */}
          <div className="grid grid-cols-3 gap-3 sm:gap-6 md:flex md:items-center md:gap-10 w-full md:w-auto">
            <div className="text-left">
              <p className="text-base sm:text-lg lg:text-2xl font-bold text-white tracking-tight truncate">
                {formatInr(property.startingPrice)}
              </p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/50 truncate">
                Starting Price
              </p>
            </div>

            <div className="text-left">
              <p className="text-base sm:text-lg lg:text-2xl font-bold text-white tracking-tight truncate">
                {property.availableUnits ? `${property.availableUnits} Units` : "Inquire"}
              </p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/50 truncate">
                Available Units
              </p>
            </div>

            <div className="text-left">
              <p className="text-base sm:text-lg lg:text-2xl font-bold text-white tracking-tight truncate">
                {property.possessionDate || "Ready"}
              </p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-white/50 truncate">
                Possession
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SPECIFICATIONS PORTAL & DIRECT INQUIRY WORKFLOW                         */}
      {/* ========================================================================= */}

      {/* Quick Navigation Sticky Bar */}
      <div className="sticky top-16 z-30 mb-8 rounded-2xl border border-border bg-card/90 backdrop-blur-md p-2 shadow-xs flex items-center justify-between overflow-x-auto">
        <div className="flex items-center gap-1 sm:gap-2 text-xs font-semibold whitespace-nowrap">
          <button
            type="button"
            onClick={() => scrollToSection("overview-section")}
            className="px-3 py-1.5 rounded-xl hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("configurations-section")}
            className="px-3 py-1.5 rounded-xl hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Floor Configurations
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("gallery-section")}
            className="px-3 py-1.5 rounded-xl hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Gallery
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("amenities-section")}
            className="px-3 py-1.5 rounded-xl hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Amenities
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("loans-section")}
            className="px-3 py-1.5 rounded-xl hover:bg-muted text-foreground transition-colors cursor-pointer"
          >
            Bank Approvals &amp; Loans
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          {voiceAvailable && (
            <button
              type="button"
              onClick={() => openAssistant("INBOUND")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-cyan-500 hover:text-slate-950 transition-all cursor-pointer"
            >
              <IoMicOutline className="size-3.5 text-cyan-500" />
              <span>Talk to AI</span>
            </button>
          )}
          <Button
            size="sm"
            onClick={() => openEnquiry("", false)}
            className="rounded-xl text-xs font-bold h-8"
          >
            Enquire Now
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Details & Right Sticky Sidebar */}
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Left Column: Remaining Information Details */}
        <div className="min-w-0 space-y-8">
          {/* Quick Metrics Matrix */}
          <dl id="overview-section" className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-4 shadow-xs">
            {[
              ["Starting Price", formatInr(property.startingPrice), IoHomeOutline],
              ["Possession", property.possessionDate || "Under Construction", IoCalendarOutline],
              ["Total Inventory", property.totalUnits ? `${property.totalUnits} Units` : "—", IoLayersOutline],
              ["Available Units", property.availableUnits ? `${property.availableUnits} Left` : "Inquire", IoShieldCheckmarkOutline],
            ].map(([k, v, Icon]) => (
              <div key={k} className="space-y-1">
                <dt className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
                  <Icon className="size-3.5 text-primary" /> {k}
                </dt>
                <dd className="text-sm sm:text-base font-bold text-foreground">{v}</dd>
              </div>
            ))}
          </dl>

          {/* Project Overview / Description */}
          {property.description && (
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                About This Project
              </h2>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-2.5">
                <p
                  className={cn(
                    "whitespace-pre-line leading-relaxed text-xs text-muted-foreground",
                    !descExpanded && "line-clamp-4"
                  )}
                >
                  {property.description}
                </p>
                <button
                  type="button"
                  onClick={() => setDescExpanded(!descExpanded)}
                  className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  {descExpanded ? "Show Less" : "Read Full Architectural Narrative"}
                </button>
              </div>
            </section>
          )}

          {/* Floor Configurations & Pricing Table */}
          <section id="configurations-section" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                Floor Configurations &amp; Pricing
              </h2>
              <span className="text-[11px] text-muted-foreground font-medium">Direct builder quotes</span>
            </div>

            {property.configurations?.length ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-xs">
                    <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="p-3 pl-4">Flat Type</th>
                        <th className="p-3">Super Built-up</th>
                        <th className="p-3">Carpet Area</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Availability</th>
                        <th className="p-3 pr-4 text-right">Inquiry</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {property.configurations.map((c) => (
                        <tr key={c._id} className="hover:bg-muted/30 transition-colors">
                          <td className="p-3 pl-4 font-bold text-foreground">{c.type}</td>
                          <td className="p-3 text-muted-foreground">{c.area || "—"}</td>
                          <td className="p-3 font-medium text-foreground">{c.carpetArea || "—"}</td>
                          <td className="p-3 font-bold text-foreground">
                            {c.priceDisplay || formatInr(c.price)}
                          </td>
                          <td className="p-3">
                            {c.availableUnits > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                {c.availableUnits} left
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-muted-foreground">Sold out</span>
                            )}
                          </td>
                          <td className="p-3 pr-4 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-lg h-7 px-3 text-[11px] font-semibold"
                              onClick={() => openEnquiry(c.type)}
                            >
                              Inquire
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
                Pricing and configuration details are currently being updated. Please submit an inquiry for the latest cost sheets.
              </p>
            )}
          </section>

          {/* Photo Gallery Grid */}
          <section id="gallery-section" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                Photo Gallery &amp; Virtual Walkthroughs
              </h2>
              <span className="text-[11px] text-muted-foreground font-medium">{property.images?.length || 0} Photos</span>
            </div>
            <Gallery
              images={property.images}
              name={property.siteName}
              onOpenLightbox={handleOpenLightbox}
            />
          </section>

          {/* Amenities Grid */}
          {property.amenities?.length > 0 && (
            <section id="amenities-section" className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                Amenities &amp; Project Features
              </h2>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {property.amenities.map((a) => (
                  <li
                    key={a}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3 text-xs font-medium shadow-2xs text-foreground"
                  >
                    <IoCheckmarkCircle className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Home Loan & Finance Information */}
          {(property.bankPartners?.length > 0 || property.financeDetails?.emiStartingFrom) && (
            <section id="loans-section" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                  <IoBusinessOutline className="text-primary size-4" /> Home Loan &amp; Bank Approvals
                </h2>
                {property.reraNumber && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    MahaRERA: {property.reraNumber}
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3.5">
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 pb-3.5 border-b border-border">
                  <div className="space-y-0.5">
                    <span className="text-[11px] text-muted-foreground">Loan Funding</span>
                    <p className="text-sm sm:text-base font-bold text-foreground">
                      Up to {property.financeDetails?.loanAvailablePercent || 80}%
                    </p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] text-muted-foreground">Down Payment</span>
                    <p className="text-sm sm:text-base font-bold text-foreground">
                      Min {property.financeDetails?.downPaymentPercent || 20}%
                    </p>
                  </div>
                  {property.financeDetails?.emiStartingFrom && (
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-muted-foreground">Starting EMI</span>
                      <p className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400">
                        {property.financeDetails.emiStartingFrom}
                      </p>
                    </div>
                  )}
                  <div className="space-y-0.5">
                    <span className="text-[11px] text-muted-foreground">Govt Subsidy</span>
                    <p className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {property.financeDetails?.pmayEligible ? "PMAY 2.0 Eligible" : "Standard Terms"}
                    </p>
                  </div>
                </div>

                {property.bankPartners?.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Approved Bank Partners:
                    </span>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {property.bankPartners.map((bank) => (
                        <span
                          key={bank}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-2xs"
                        >
                          <IoShieldCheckmarkOutline className="text-emerald-600 size-3" /> {bank}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* AI Voice Assistant Banner inside Project */}
          <section className="overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 via-secondary/40 to-transparent p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                  <IoSparklesOutline /> Conversational Assistant
                </span>
                <h3 className="text-base font-bold text-foreground">
                  Have questions about {property.siteName}?
                </h3>
                <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
                  Ask Vistara AI in Marathi, Hindi, or English. Get verified answers about parking, floor plans, and site visits with zero broker delays.
                </p>
              </div>

              {voiceAvailable && (
                <Button
                  onClick={() => openAssistant("INBOUND")}
                  className="rounded-xl font-bold text-xs gap-2 bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-sm"
                >
                  <IoMicOutline className="size-4" /> Speak with AI
                </Button>
              )}
            </div>
          </section>

          {/* Official Brochure Link */}
          {property.brochure && (
            <div className="pt-1">
              <a
                href={property.brochure}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary hover:underline"
              >
                <IoDocumentOutline className="size-3.5" /> Download Official Project Brochure (PDF)
              </a>
            </div>
          )}
        </div>

        {/* Right Sticky Sidebar (Desktop Booking & Inquiry Portal) */}
        <aside className="hidden lg:block">
          <div className="sticky top-32 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xl">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Starting from</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {formatInr(property.startingPrice)}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                All-inclusive verified developer base quote
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-border">
              {voiceAvailable && (
                <Button
                  className="h-11 w-full rounded-xl gap-2 font-bold text-xs bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                  onClick={() => openAssistant("INBOUND")}
                  data-testid="talk-to-ai"
                >
                  <IoMicOutline className="size-4" />
                  <span>Talk to AI Assistant</span>
                </Button>
              )}

              <Button
                variant="outline"
                className="h-11 w-full rounded-xl font-bold text-xs"
                onClick={() => openEnquiry("", false)}
                data-testid="enquire-now"
              >
                Submit Written Inquiry
              </Button>

              <Button
                variant="outline"
                className="h-11 w-full rounded-xl font-semibold text-xs"
                onClick={() => openEnquiry("", true)}
              >
                <IoCalendarOutline className="size-4 mr-1.5 text-primary" />
                <span>Schedule In-Person Visit</span>
              </Button>
            </div>

            {/* Trust Assurances */}
            <div className="rounded-xl bg-muted/50 p-4 space-y-1.5 text-xs text-muted-foreground border border-border">
              <p className="font-semibold text-foreground flex items-center gap-1.5 text-[11px]">
                <IoShieldCheckmarkOutline className="size-4 text-emerald-600" /> Vistara Verified Direct Listing
              </p>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Direct developer documentation. Zero brokerage. Voice AI answers checked against official site paperwork.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Floating Bottom Action Bar (Mobile Only) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-2xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase font-bold text-muted-foreground">From</p>
            <p className="text-base font-black text-foreground truncate">{formatInr(property.startingPrice)}</p>
          </div>

          <div className="flex flex-1 gap-2 justify-end">
            {voiceAvailable && (
              <Button
                className="h-10 rounded-xl px-3 font-bold gap-1.5 text-xs bg-primary text-primary-foreground"
                onClick={() => openAssistant("INBOUND")}
              >
                <IoMicOutline className="size-4" />
                <span>Talk to AI</span>
              </Button>
            )}
            <Button
              variant="default"
              className="h-10 rounded-xl px-4 font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black"
              onClick={() => openEnquiry("", false)}
            >
              Inquire
            </Button>
          </div>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      <PhotoLightbox
        images={property.images}
        initialIndex={lightboxIndex}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        title={property.siteName}
      />

      {/* Inquiry Dialog Modal */}
      <EnquiryDialog
        open={enquiryOpen}
        onOpenChange={setEnquiryOpen}
        property={property}
        defaultConfig={enquiryConfig}
        voiceAvailable={voiceAvailable}
        onAssistant={openAssistant}
        isVisit={isVisitMode}
      />
    </div>
  );
}

import { useState } from "react";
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
} from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TextField, TextAreaField, SelectField } from "@/components/form/Field";
import { EmptyState, ErrorState, PageLoader, Pill, apiError, formatInr } from "@/components/reusables";
import { useAssistant } from "@/components/voice/AssistantFlow";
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
  message: z.string().max(1000).optional(),
});

function EnquiryDialog({ open, onOpenChange, ...rest }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg rounded-2xl p-6" data-testid="enquiry-dialog">
        <EnquiryBody onOpenChange={onOpenChange} {...rest} />
      </DialogContent>
    </Dialog>
  );
}

function EnquiryBody({ onOpenChange, property, defaultConfig, onAssistant, voiceAvailable }) {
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
      preferredContactTime: "",
      message: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      const { data } = await leadService.submitInquiry({ ...values, propertyId: property._id });
      setDone({ lead: data.data.lead, leadToken: data.data.leadToken });
    } catch (err) {
      toast.error(apiError(err, "We couldn't submit your enquiry. Please try again."));
    }
  };

  return (
    <>
      {!done ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <DialogHeader className="text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <IoBusinessOutline className="size-3.5" /> Project Enquiry
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight">
              Enquire about {property.siteName}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              Share your details and the verified builder sales team will provide official floor plans, cost sheets, and site visit passes.
            </DialogDescription>
          </DialogHeader>

          <TextField label="Full Name" required autoComplete="name" error={errors.name?.message} {...register("name")} />

          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              label="Mobile Number"
              required
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="98220 12345"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <TextField label="Email Address" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              label="Preferred Language"
              options={[
                { value: "mr", label: "मराठी (Default)" },
                { value: "hi", label: "हिंदी" },
                { value: "en", label: "English" },
              ]}
              {...register("language")}
            />
            <SelectField
              label="Interested Flat Type"
              placeholder="Select flat type"
              options={(property.configurations || []).map((c) => ({ value: c.type, label: `${c.type} (${c.area})` }))}
              {...register("configuration")}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              label="Purchase Purpose"
              options={[
                { value: "Not Disclosed", label: "Prefer not to say" },
                { value: "Self Use", label: "Self use / End use" },
                { value: "Investment", label: "Investment" },
              ]}
              {...register("purpose")}
            />
            <TextField label="Budget Bracket" placeholder="e.g. ₹40–50 Lakh" error={errors.budget?.message} {...register("budget")} />
          </div>

          <TextAreaField
            label="Specific Requirements / Questions"
            rows={2}
            placeholder="Floor preference, parking, loan assistance, or preferred visit date…"
            {...register("message")}
          />

          <Button
            type="submit"
            className="h-11 w-full rounded-xl font-semibold shadow-md shadow-primary/20"
            disabled={isSubmitting}
            data-testid="submit-enquiry"
          >
            {isSubmitting ? "Submitting Enquiry…" : "Submit Official Enquiry"}
          </Button>
        </form>
      ) : (
        <div className="space-y-4 py-2 text-center" data-testid="enquiry-success">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 ring-8 ring-emerald-500/10">
            <IoCheckmarkCircle className="size-8" />
          </span>

          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-xl font-bold tracking-tight">
              Enquiry Received, {done.lead.name.split(" ")[0]}!
            </DialogTitle>
            <DialogDescription className="text-center text-sm text-muted-foreground">
              Your details for <strong className="text-foreground">{property.siteName}</strong> have been shared with the authorized builder team.
            </DialogDescription>
          </DialogHeader>

          {voiceAvailable && (
            <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 via-primary/5 to-transparent p-4 text-left">
              <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <IoSparklesOutline className="text-cyan-500" /> Want immediate answers?
              </p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                You can speak with <strong className="text-foreground">Vistara AI</strong> right now in Marathi or English, or request an instant callback.
              </p>
              <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                <Button
                  className="h-10 rounded-xl gap-2 font-semibold shadow-sm"
                  onClick={() => {
                    onOpenChange(false);
                    onAssistant("OUTBOUND", done);
                  }}
                  data-testid="enquiry-callback"
                >
                  <IoCallOutline className="size-4" /> Request Instant Call
                </Button>
                <Button
                  variant="outline"
                  className="h-10 rounded-xl gap-2 font-semibold"
                  onClick={() => {
                    onOpenChange(false);
                    onAssistant("INBOUND", done);
                  }}
                >
                  <IoMicOutline className="size-4" /> Talk to AI Now
                </Button>
              </div>
            </div>
          )}

          <Button variant="ghost" className="rounded-xl" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      )}
    </>
  );
}

function Gallery({ images, name }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failed, setFailed] = useState({});

  const validImages = (images || []).filter((src) => !failed[src]);

  if (!validImages.length) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-2xl bg-slate-100 text-muted-foreground border border-border">
        <IoBusinessOutline className="size-14 opacity-40" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Big Hero Image */}
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
        <img
          src={validImages[Math.min(activeIdx, validImages.length - 1)]}
          alt={`${name} photo ${activeIdx + 1}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const bad = e.currentTarget.getAttribute("src");
            setFailed((f) => ({ ...f, [bad]: true }));
          }}
          className="size-full object-cover transition-all duration-300"
        />

        {/* Counter Badge */}
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-sm">
          {activeIdx + 1} of {validImages.length} Photos
        </span>
      </div>

      {/* Thumbnails Row */}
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
                "h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer shadow-xs",
                idx === activeIdx
                  ? "border-primary ring-2 ring-primary/30 opacity-100 scale-102"
                  : "border-transparent opacity-65 hover:opacity-100",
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
  const [enquiryConfig, setEnquiryConfig] = useState("");

  const load = useAsync(() => propertyService.getPropertyById(id).then((r) => r.data.data.property), [id]);
  const property = load.data?._id === id ? load.data : null;
  const error = load.error ? (load.error?.response?.status === 404 ? "NOT_FOUND" : "We couldn't load this property.") : null;

  if (!property && !error) return <PageLoader label="Loading verified property data…" />;

  if (error === "NOT_FOUND")
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <EmptyState
          icon={IoBusinessOutline}
          title="Project not found"
          description="This residential project may have been relocated or is no longer listed in active inventory."
          action={
            <Button asChild variant="outline" className="rounded-xl mt-3">
              <Link to="/properties">Browse all active properties</Link>
            </Button>
          }
        />
      </div>
    );

  if (error)
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error} onRetry={load.reload} />
      </div>
    );

  const openAssistant = (mode, lead) =>
    assistant.open({ property, mode, ...(lead ? { leadToken: lead.leadToken, lead: lead.lead } : {}) });

  const soldOut = property.status === "SOLD_OUT";
  const openEnquiry = (cfg = "") => {
    setEnquiryConfig(cfg);
    setEnquiryOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-32 sm:px-6 lg:px-8 lg:pb-16">
      {/* Breadcrumb Bar */}
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <IoChevronForward className="size-3" />
        <Link to="/properties" className="hover:text-foreground">Properties</Link>
        <IoChevronForward className="size-3" />
        <span className="text-foreground truncate">{property.siteName}</span>
      </div>

      {/* Main Project Header */}
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {soldOut ? (
              <span className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive">
                Sold Out
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <IoShieldCheckmarkOutline className="size-3.5" /> RERA Verified • Open for Booking
              </span>
            )}
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {property.city}, Maharashtra
            </span>
          </div>

          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {property.siteName}
          </h1>

          {property.tagline && (
            <p className="mt-1 text-base text-muted-foreground">{property.tagline}</p>
          )}

          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <IoLocationOutline className="size-4 shrink-0 text-primary" />
            <span>{[property.address, property.city, property.state, property.pincode].filter(Boolean).join(", ")}</span>
          </p>
        </div>

        {/* Starting Price Box (Desktop) */}
        <div className="hidden md:flex flex-col items-end">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Starting from</span>
          <span className="text-3xl font-black tracking-tight text-foreground">
            {formatInr(property.startingPrice)}
          </span>
          {property.availableUnits > 0 && (
            <span className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {property.availableUnits} units available
            </span>
          )}
        </div>
      </div>

      {/* Main Grid: Gallery & Details vs Sticky Sidebar */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left Column: Details & Gallery */}
        <div className="min-w-0 space-y-10">
          <Gallery images={property.images} name={property.siteName} />

          {/* Quick Metrics Matrix */}
          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-4 shadow-xs">
            {[
              ["Starting Price", formatInr(property.startingPrice), IoHomeOutline],
              ["Possession", property.possessionDate || "Under Construction", IoCalendarOutline],
              ["Total Units", property.totalUnits || "—", IoLayersOutline],
              ["Available", property.totalUnits ? `${property.availableUnits} Units` : "Enquire", IoShieldCheckmarkOutline],
            ].map(([k, v, Icon]) => (
              <div key={k} className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Icon className="size-3.5 text-primary" /> {k}
                </dt>
                <dd className="text-base sm:text-lg font-bold text-foreground">{v}</dd>
              </div>
            ))}
          </dl>

          {/* Project Description */}
          {property.description && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Project Overview</h2>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <p className="whitespace-pre-line leading-relaxed text-sm text-muted-foreground">
                  {property.description}
                </p>
              </div>
            </section>
          )}

          {/* Configurations & Pricing Table */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Floor Configurations &amp; Pricing
              </h2>
              <span className="text-xs text-muted-foreground">Direct builder quotes</span>
            </div>

            {property.configurations?.length ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="p-3.5 pl-5">Flat Type</th>
                        <th className="p-3.5">Super Built-up</th>
                        <th className="p-3.5">Carpet Area</th>
                        <th className="p-3.5">Price</th>
                        <th className="p-3.5">Availability</th>
                        <th className="p-3.5 pr-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {property.configurations.map((c) => (
                        <tr key={c._id} className="hover:bg-muted/30 transition-colors">
                          <td className="p-3.5 pl-5 font-bold text-foreground">{c.type}</td>
                          <td className="p-3.5 text-muted-foreground">{c.area || "—"}</td>
                          <td className="p-3.5 font-medium text-foreground">{c.carpetArea || "—"}</td>
                          <td className="p-3.5 font-extrabold text-foreground">
                            {c.priceDisplay || formatInr(c.price)}
                          </td>
                          <td className="p-3.5">
                            {c.availableUnits > 0 ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                                {c.availableUnits} left
                              </span>
                            ) : (
                              <span className="text-xs font-medium text-muted-foreground">Sold out</span>
                            )}
                          </td>
                          <td className="p-3.5 pr-5 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-lg h-8 text-xs font-semibold"
                              onClick={() => openEnquiry(c.type)}
                            >
                              Enquire
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Pricing and configuration details are currently being updated. Please submit an enquiry for the latest brochure.
              </p>
            )}
          </section>

          {/* Amenities Grid */}
          {property.amenities?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Amenities &amp; Features</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {property.amenities.map((a) => (
                  <li
                    key={a}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 text-sm font-semibold shadow-2xs"
                  >
                    <IoCheckmarkCircle className="size-5 shrink-0 text-emerald-600" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Home Loan & Finance Information */}
          {(property.bankPartners?.length > 0 || property.financeDetails?.emiStartingFrom) && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <IoBusinessOutline className="text-primary size-5" /> Home Loan &amp; Bank Approvals
                </h2>
                {property.reraNumber && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    RERA: {property.reraNumber}
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
                {/* Finance Metrics Matrix */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pb-4 border-b border-border/60">
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Loan Funding</span>
                    <p className="text-base font-bold text-foreground">
                      Up to {property.financeDetails?.loanAvailablePercent || 80}%
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Down Payment</span>
                    <p className="text-base font-bold text-foreground">
                      Min {property.financeDetails?.downPaymentPercent || 20}%
                    </p>
                  </div>
                  {property.financeDetails?.emiStartingFrom && (
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Starting EMI</span>
                      <p className="text-base font-bold text-primary">
                        {property.financeDetails.emiStartingFrom}
                      </p>
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Govt Subsidy</span>
                    <p className="text-base font-bold text-emerald-600">
                      {property.financeDetails?.pmayEligible ? "PMAY 2.0 Eligible" : "Standard Terms"}
                    </p>
                  </div>
                </div>

                {/* Approved Bank Badges */}
                {property.bankPartners?.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Approved Bank Partners:
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {property.bankPartners.map((bank) => (
                        <span
                          key={bank}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs"
                        >
                          <IoShieldCheckmarkOutline className="text-emerald-600 size-3.5" /> {bank}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Special Finance Offers */}
                {property.financeDetails?.specialOffers && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs leading-relaxed text-foreground">
                    <strong className="text-primary font-semibold">Finance Offer: </strong>
                    {property.financeDetails.specialOffers}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* AI Voice Assistant Banner in Details */}
          <section className="overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-cyan-500/5 to-transparent p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                  <IoSparklesOutline /> Conversational Assistant
                </span>
                <h3 className="text-lg font-bold text-foreground">
                  Have questions about {property.siteName}?
                </h3>
                <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
                  Ask Vistara AI in Marathi, Hindi, or English. Get immediate verified details about parking, payment schedules, and site visits.
                </p>
              </div>

              {voiceAvailable && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => openAssistant("INBOUND")}
                    className="rounded-xl font-semibold gap-2 shadow-sm"
                  >
                    <IoMicOutline className="size-4" /> Talk to AI Now
                  </Button>
                </div>
              )}
            </div>
          </section>

          {/* Brochure Link */}
          {property.brochure && (
            <div className="pt-2">
              <a
                href={property.brochure}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                <IoDocumentOutline className="size-4" /> Download Official Project Brochure (PDF)
              </a>
            </div>
          )}
        </div>

        {/* Right Sticky Column (Desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Starting from</p>
              <p className="mt-1 text-3xl font-black tracking-tight text-foreground">
                {formatInr(property.startingPrice)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                All-inclusive verified developer base price
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-border">
              {voiceAvailable ? (
                <>
                  <Button
                    className="h-12 w-full rounded-xl gap-2 font-bold shadow-md shadow-primary/20 text-sm"
                    onClick={() => openAssistant("INBOUND")}
                    data-testid="talk-to-ai"
                  >
                    <IoMicOutline className="size-4.5 animate-pulse" />
                    <span>Talk to AI Assistant</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-11 w-full rounded-xl gap-2 font-semibold text-sm"
                    onClick={() => openAssistant("OUTBOUND")}
                    data-testid="request-call"
                  >
                    <IoCallOutline className="size-4" />
                    <span>Get a Call from AI</span>
                  </Button>
                </>
              ) : (
                <p className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                  Voice assistant is offline. Please submit an enquiry form.
                </p>
              )}

              <Button
                variant={voiceAvailable ? "ghost" : "default"}
                className="h-11 w-full rounded-xl font-semibold text-sm"
                onClick={() => openEnquiry()}
                data-testid="enquire-now"
              >
                Submit Written Enquiry
              </Button>
            </div>

            {/* Trust Assurances */}
            <div className="rounded-xl bg-muted/40 p-3.5 space-y-2 text-xs text-muted-foreground border border-border">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <IoShieldCheckmarkOutline className="size-4 text-emerald-600" /> Vistara Verified Project
              </p>
              <p className="leading-relaxed">
                Direct builder documentation. Zero brokerage. Voice AI answers verified by site team.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Floating Bottom Bar (Mobile Only) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-2xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Price from</p>
            <p className="text-base font-extrabold text-foreground truncate">{formatInr(property.startingPrice)}</p>
          </div>

          <div className="flex flex-1 gap-2 justify-end">
            {voiceAvailable && (
              <Button
                className="h-11 rounded-xl px-4 font-bold gap-2 text-xs flex-1"
                onClick={() => openAssistant("INBOUND")}
              >
                <IoMicOutline className="size-4" /> Talk to AI
              </Button>
            )}
            <Button
              variant={voiceAvailable ? "outline" : "default"}
              className="h-11 rounded-xl px-4 font-bold text-xs flex-1"
              onClick={() => openEnquiry()}
            >
              Enquire
            </Button>
          </div>
        </div>
      </div>

      <EnquiryDialog
        open={enquiryOpen}
        onOpenChange={setEnquiryOpen}
        property={property}
        defaultConfig={enquiryConfig}
        voiceAvailable={voiceAvailable}
        onAssistant={openAssistant}
      />
    </div>
  );
}

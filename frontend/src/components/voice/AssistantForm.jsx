import { useMemo } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IoCall, IoShieldCheckmarkOutline, IoBusinessOutline, IoLocationOutline, IoTimeOutline } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TextField, SelectField } from "@/components/form/Field";
import { formatInr } from "@/components/reusables";
import { useAsync } from "@/hooks/useAsync";
import { propertyService } from "@/services/property.service";
import { useCallQuota } from "@/features/voice/callQuota";
import { cn } from "@/lib/utils";
import { LANGS, T } from "./voiceStrings";
import { QuotaBadge } from "./CallUI";

const baseSchema = z.object({
  propertyId: z.string().min(1, "Please choose a project"),
  name: z.string().trim().min(2, "Please enter your name"),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => /^(\+?91[\s-]?)?0?[6-9]\d{4}[\s-]?\d{5}$/.test(v) || /^\+\d{8,15}$/.test(v.replace(/[\s-]/g, "")),
      "Enter a valid 10-digit mobile number",
    ),
  gender: z.enum(["Male", "Female", "Other", "Not Specified"]),
  language: z.enum(["mr", "hi", "en"]),
  configuration: z.string().optional(),
  purpose: z.enum(["Self Use", "Investment", "Not Disclosed"]),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the consent to continue" }) }),
  website: z.string().max(0).optional(),
});
const leadSchema = baseSchema.extend({ name: z.string().optional(), phone: z.string().optional() });

function LanguagePicker({ value, onChange }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-medium">Conversation language</legend>
      <div role="radiogroup" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
        {LANGS.map((l) => (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={value === l.value}
            onClick={() => onChange(l.value)}
            className={cn(
              "flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-lg px-2 py-1.5 text-center transition",
              value === l.value ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="text-sm leading-tight font-semibold">{l.label}</span>
            <span className="text-[10px] leading-tight opacity-70">{l.sub}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function LimitReached({ strings, onClose }) {
  const { limit } = useCallQuota();
  return (
    <div className="space-y-4 py-2 text-center" data-testid="limit-reached">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/5">
        <IoTimeOutline className="size-7" />
      </span>
      <div className="space-y-1.5">
        <h3 className="text-lg font-bold">{strings.limitTitle}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{strings.limitBody(limit)}</p>
      </div>
      <QuotaBadge strings={strings} />
      <Button className="h-11 w-full rounded-xl" onClick={onClose}>
        {strings.close}
      </Button>
    </div>
  );
}

export default function AssistantForm({ request, onSubmit, onClose, submitting }) {
  const { mode, lead } = request;
  const hasLead = Boolean(request.leadToken);
  const outbound = mode === "OUTBOUND";
  const { remaining } = useCallQuota();

  const needsPicker = !request.property;
  const projects = useAsync(() => propertyService.getProperties({ limit: 50 }).then((r) => r.data?.data?.properties || []), [], { enabled: needsPicker });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(hasLead ? leadSchema : baseSchema),
    defaultValues: {
      propertyId: request.property?._id || "",
      name: lead?.name || "",
      phone: lead?.phone || "",
      gender: lead?.gender || "Not Specified",
      language: lead?.language || "mr",
      configuration: lead?.configuration || "",
      purpose: "Not Disclosed",
      consent: false,
      website: "",
    },
  });

  const propertyId = useWatch({ control, name: "propertyId" });
  const strings = T.en;

  const property = useMemo(
    () => request.property || (projects.data || []).find((p) => p._id === propertyId) || null,
    [request.property, projects.data, propertyId],
  );
  const configs = property?.configurations || [];

  if (remaining <= 0) return <LimitReached strings={strings} onClose={onClose} />;

  return (
    <form onSubmit={handleSubmit((values) => onSubmit({ ...values, property }))} className="space-y-4" noValidate>
      <DialogHeader className="pr-8 text-left">
        <DialogTitle className="text-xl font-bold tracking-tight">{outbound ? "Get a call from Vistara AI" : "Talk to Vistara AI"}</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed">
          {outbound
            ? "Our AI assistant will ring you right away. You can answer or decline when it rings."
            : "Ask about price, configurations, amenities or site visits — in Marathi, Hindi or English."}
        </DialogDescription>
      </DialogHeader>

      {needsPicker ? (
        <SelectField
          label="Project"
          required
          placeholder={projects.loading ? "Loading projects…" : "Select a project"}
          options={(projects.data || []).map((p) => ({ value: p._id, label: `${p.siteName}${p.city ? ` — ${p.city}` : ""}` }))}
          error={errors.propertyId?.message || (projects.error ? "Could not load projects. Please try again." : undefined)}
          {...register("propertyId")}
        />
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
          {property?.images?.[0] ? (
            <img src={property.images[0]} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
          ) : (
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <IoBusinessOutline className="size-6" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{property?.siteName}</p>
            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
              <IoLocationOutline className="size-3 shrink-0" />
              {[property?.city, property?.state].filter(Boolean).join(", ")}
              {property?.startingPrice ? ` · from ${formatInr(property.startingPrice)}` : ""}
            </p>
          </div>
        </div>
      )}

      {hasLead ? (
        <p className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-2.5 text-xs text-muted-foreground">
          <IoShieldCheckmarkOutline className="size-4 shrink-0 text-primary" />
          <span>
            Calling for <strong className="text-foreground">{lead?.name}</strong> ({lead?.phone})
          </span>
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Full name" required placeholder="e.g. Rahul Patil" autoComplete="name" error={errors.name?.message} {...register("name")} />
          <TextField
            label="Mobile number"
            required
            type="tel"
            inputMode="tel"
            placeholder="98220 12345"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>
      )}

      <Controller control={control} name="language" render={({ field }) => <LanguagePicker value={field.value} onChange={field.onChange} />} />

      {!hasLead && (
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Flat type"
            placeholder="Any"
            options={configs.map((c) => ({ value: c.type, label: c.area ? `${c.type} (${c.area})` : c.type }))}
            {...register("configuration")}
          />
          <SelectField
            label="Purpose"
            options={[
              { value: "Not Disclosed", label: "Just exploring" },
              { value: "Self Use", label: "Self use" },
              { value: "Investment", label: "Investment" },
            ]}
            {...register("purpose")}
          />
        </div>
      )}

      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" {...register("website")} />

      <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground transition hover:bg-muted/50">
        <input type="checkbox" className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--primary)]" data-testid="consent" {...register("consent")} />
        <span>
          I agree to speak with the <strong className="text-foreground">Vistara AI assistant</strong>. The call is recorded and transcribed so our team can follow up.
        </span>
      </label>
      {errors.consent && (
        <p role="alert" className="-mt-2 text-xs font-medium text-destructive">
          {errors.consent.message}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <QuotaBadge strings={strings} />
      </div>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
        <Button type="button" variant="outline" className="h-11 rounded-xl sm:flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-11 gap-2 rounded-xl font-semibold sm:flex-[2]" disabled={submitting} data-testid="start-call">
          <IoCall className="size-4" />
          {submitting ? "Connecting…" : outbound ? "Request call" : "Start call"}
        </Button>
      </div>
    </form>
  );
}

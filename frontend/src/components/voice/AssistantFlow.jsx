import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  IoCall,
  IoMic,
  IoMicOff,
  IoShieldCheckmarkOutline,
  IoCheckmarkCircle,
  IoAlertCircle,
  IoBusinessOutline,
  IoLocationOutline,
  IoSparklesOutline,
  IoChatbubbleEllipsesOutline,
  IoVolumeHighOutline,
} from "react-icons/io5";
import logo from "@/assets/logo-mark.png";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TextField, SelectField } from "@/components/form/Field";
import { aiService } from "@/services/ai.service";
import { CallClient, micMessage } from "@/features/voice/callClient";
import { Ringtone } from "@/features/voice/ringtone";
import { cn } from "@/lib/utils";
import { formatInr } from "@/components/reusables";

const AssistantContext = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useAssistant = () => useContext(AssistantContext);

const LANGS = [
  { value: "mr", label: "मराठी", native: "मराठी (Default)", hint: "Natural Marathi speech" },
  { value: "hi", label: "हिंदी", native: "हिंदी", hint: "Hindi conversation" },
  { value: "en", label: "English", native: "English", hint: "English conversation" },
];

const SUGGESTED_QUESTIONS = [
  { mr: "2 BHK ची किंमत काय आहे?", en: "What is the 2 BHK price?" },
  { mr: "Site visit कधी करू शकतो?", en: "Can I schedule a site visit?" },
  { mr: "Parking आणि Amenities काय आहेत?", en: "What are the parking & amenities?" },
  { mr: "Possession date कधी आहे?", en: "When is the possession date?" },
];

const T = {
  en: {
    dialing: "Vistara AI is connecting your call…",
    ringing: "Incoming property call",
    connecting: "Establishing audio stream…",
    listening: "Listening… Speak in English, Marathi, or Hindi",
    thinking: "Checking property details…",
    speaking: "Vistara AI is speaking…",
    muted: "Microphone is muted — tap unmute to speak",
    accept: "Pick up",
    decline: "Decline",
    end: "End Call",
    mute: "Mute",
    unmute: "Unmute",
    cancel: "Cancel",
    endedTitle: "Call Summary Recorded",
    thanks: "Thank you for speaking with Vistara AI! Our sales team has received your requirements and conversation transcript for follow-up.",
    declined: "No problem. Our team will reach out at a time that suits you best.",
    missed: "You missed the call. You can request another one any time.",
    failed: "The voice call could not be completed. Please check your mic permissions.",
    close: "Close",
    again: "Request call again",
    limit: "Call time limit reached (max 10 minutes)",
    acceptToTalk: "Tap pick up to speak with the real-estate assistant",
  },
  mr: {
    dialing: "विस्तारा AI तुम्हाला लगेच कॉल करत आहे…",
    ringing: "येणारा प्रॉपर्टी कॉल",
    connecting: "ऑडिओ कनेक्ट होत आहे…",
    listening: "ऐकत आहे… मराठी किंवा इंग्लिशमध्ये बोला",
    thinking: "प्रॉपर्टीची माहिती तपासत आहे…",
    speaking: "विस्तारा AI बोलत आहे…",
    muted: "माइक बंद आहे — बोलण्यासाठी अनम्यूट करा",
    accept: "कॉल उचला",
    decline: "नाकारा",
    end: "कॉल संपवा",
    mute: "माइक बंद",
    unmute: "माइक सुरू",
    cancel: "रद्द करा",
    endedTitle: "कॉल यशस्वीपणे संपला",
    thanks: "विस्तारा AI शी बोलल्याबद्दल धन्यवाद! तुमच्या गरजा आणि संभाषण सारांश आमच्या सेल्स टीमकडे पाठवला आहे.",
    declined: "काही हरकत नाही. आमची टीम तुमच्या सोयीच्या वेळी संपर्क करेल.",
    missed: "तुमचा कॉल चुकला. तुम्ही कधीही पुन्हा कॉल मागवू शकता.",
    failed: "कॉल पूर्ण होऊ शकला नाही. कृपया माइक परवानगी तपासा.",
    close: "बंद करा",
    again: "पुन्हा कॉल मागवा",
    limit: "कॉलची वेळमर्यादा संपली (कमाल १० मिनिटे)",
    acceptToTalk: "सहाय्यकाशी बोलण्यासाठी कॉल उचला",
  },
  hi: {
    dialing: "विस्तारा AI आपको अभी कॉल कर रहा है…",
    ringing: "इनकमिंग प्रॉपर्टी कॉल",
    connecting: "ऑडियो कनेक्ट हो रहा है…",
    listening: "सुन रहा है… हिंदी, मराठी या इंग्लिश में बोलें",
    thinking: "प्रॉपर्टी की जानकारी जांची जा रही है…",
    speaking: "विस्तारा AI बोल रहा है…",
    muted: "माइक बंद है — बोलने के लिए अनम्यूट करें",
    accept: "कॉल उठाएँ",
    decline: "काटें",
    end: "कॉल खत्म करें",
    mute: "म्यूट",
    unmute: "अनम्यूट",
    cancel: "रद्द करें",
    endedTitle: "कॉल समाप्त",
    thanks: "विस्तारा AI से बात करने के लिए धन्यवाद! आपकी आवश्यकताएं और सारांश हमारी सेल्स टीम तक पहुंच गया है।",
    declined: "कोई बात नहीं। हमारी टीम आपके सुविधाजनक समय पर संपर्क करेगी।",
    missed: "आपका कॉल छूट गया। आप कभी भी दोबारा कॉल मंगवा सकते हैं।",
    failed: "कॉल पूरा नहीं हो सका। कृपया माइक अनुमति जांचें।",
    close: "बंद करें",
    again: "दोबारा कॉल मंगवाएँ",
    limit: "कॉल की समय सीमा पूरी हुई",
    acceptToTalk: "सहायक से बात करने के लिए कॉल उठाएँ",
  },
};

const formSchema = z.object({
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
  budget: z.string().max(60).optional(),
  purpose: z.enum(["Self Use", "Investment", "Not Disclosed"]),
  consent: z.literal(true, { errorMap: () => ({ message: "Please accept the consent to continue" }) }),
  website: z.string().max(0).optional(), // honeypot
});

function LanguagePills({ value, onChange }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Conversation Language / भाषा निवडा
      </label>
      <div className="grid grid-cols-3 gap-2">
        {LANGS.map((l) => {
          const selected = value === l.value;
          return (
            <button
              key={l.value}
              type="button"
              onClick={() => onChange(l.value)}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-all",
                selected
                  ? "border-primary bg-primary/10 text-primary shadow-xs ring-1 ring-primary/30"
                  : "border-border bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <span className="text-sm font-semibold">{l.label}</span>
              <span className="text-[10px] text-muted-foreground">{l.value === "mr" ? "मराठी (Default)" : l.native}</span>
              {selected && <span className="absolute -top-1 -right-1 flex size-2 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------- Pre-Call Entry Form ----------------------------- */

function AssistantForm({ request, onSubmit, onClose, submitting }) {
  const { property, mode, lead } = request;
  const hasLead = Boolean(request.leadToken);
  const configs = property?.configurations || [];
  const outbound = mode === "OUTBOUND";

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(hasLead ? formSchema.extend({ name: z.string().optional(), phone: z.string().optional() }) : formSchema),
    defaultValues: {
      name: lead?.name || "",
      phone: lead?.phone || "",
      gender: lead?.gender || "Not Specified",
      language: lead?.language || "mr",
      configuration: lead?.configuration || "",
      budget: "",
      purpose: "Not Disclosed",
      consent: false,
      website: "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Property Context Header */}
      <div className="relative -mx-6 -mt-6 mb-2 overflow-hidden border-b border-border bg-gradient-to-br from-navy via-slate-900 to-navy p-5 text-white">
        <div className="flex items-start gap-3.5">
          {property?.images?.[0] ? (
            <img
              src={property.images[0]}
              alt={property.siteName}
              className="size-14 shrink-0 rounded-xl object-cover ring-1 ring-white/20 shadow-md"
            />
          ) : (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-300">
              <IoBusinessOutline className="size-7" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-cyan-300 uppercase ring-1 ring-cyan-400/30">
                <IoSparklesOutline className="size-2.5" /> AI Voice Assistant
              </span>
              {property?.startingPrice && (
                <span className="text-xs font-semibold text-emerald-400">
                  from {formatInr(property.startingPrice)}
                </span>
              )}
            </div>
            <h3 className="mt-1 truncate text-base font-bold text-white">{property?.siteName}</h3>
            <p className="flex items-center gap-1 text-xs text-slate-300">
              <IoLocationOutline className="size-3 text-cyan-400" />
              {property?.city}, Maharashtra
            </p>
          </div>
        </div>
      </div>

      <DialogHeader className="pt-1 text-left">
        <DialogTitle className="text-xl font-bold tracking-tight">
          {outbound ? "Get a Instant Call from Vistara AI" : "Start Live Voice Conversation"}
        </DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
          {outbound
            ? `Provide your contact number and our AI assistant will ring you immediately to discuss ${property?.siteName}. You can accept or decline when it rings.`
            : `Speak directly with our real-estate AI assistant in Marathi, Hindi, or English. Ask about pricing, floor plans, amenities, and site visits.`}
        </DialogDescription>
      </DialogHeader>

      {hasLead ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-xs">
          <IoShieldCheckmarkOutline className="size-4 shrink-0 text-primary" />
          <p className="text-muted-foreground">
            Connecting for <strong className="text-foreground">{lead?.name}</strong> ({lead?.phone})
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Full Name"
            required
            placeholder="e.g. Rahul Patil"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
          <TextField
            label="Mobile Number"
            required
            type="tel"
            inputMode="tel"
            placeholder="98220 12345"
            autoComplete="tel"
            error={errors.phone?.message}
            hint="Indian mobile number"
            {...register("phone")}
          />
        </div>
      )}

      {/* Language Selector */}
      <Controller
        control={control}
        name="language"
        render={({ field }) => <LanguagePills value={field.value} onChange={field.onChange} />}
      />

      {!hasLead && (
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Interested Flat Type"
            placeholder="Select configuration"
            options={configs.map((c) => ({ value: c.type, label: `${c.type} (${c.area})` }))}
            {...register("configuration")}
          />
          <SelectField
            label="Purchase Purpose"
            options={[
              { value: "Not Disclosed", label: "General enquiry" },
              { value: "Self Use", label: "Self use / End use" },
              { value: "Investment", label: "Investment" },
            ]}
            {...register("purpose")}
          />
        </div>
      )}

      {/* honeypot: hidden from bots */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        {...register("website")}
      />

      {/* Consent Box */}
      <label className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground hover:bg-muted/50 transition cursor-pointer">
        <input
          type="checkbox"
          className="mt-0.5 size-4 accent-[var(--primary)] rounded cursor-pointer"
          data-testid="consent"
          {...register("consent")}
        />
        <span>
          <IoShieldCheckmarkOutline className="mr-1 inline size-3.5 text-primary" />
          I agree to speak with the <strong className="text-foreground">Vistara AI Assistant</strong>. This conversation is
          recorded and transcribed for lead follow-up and verified property assistance.
        </span>
      </label>
      {errors.consent && (
        <p role="alert" className="-mt-2 text-xs font-medium text-destructive">
          {errors.consent.message}
        </p>
      )}

      {/* Submit / Cancel Buttons */}
      <div className="flex gap-2.5 pt-2">
        <Button type="button" variant="outline" className="h-11 flex-1 rounded-xl" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-11 flex-[2] rounded-xl gap-2 font-semibold shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition"
          disabled={submitting}
          data-testid="start-call"
        >
          <IoCall className="size-4 animate-pulse" />
          {submitting ? "Connecting…" : outbound ? "Request Instant Call" : "Start Live Voice Call"}
        </Button>
      </div>
    </form>
  );
}

/* ------------------------------- Avatar / Assistant Orb ------------------------------- */

function Avatar({ state, ringing }) {
  const isSpeaking = state === "SPEAKING";
  const isListening = state === "LISTENING";
  const isThinking = state === "THINKING";
  const isMuted = state === "MUTED";

  return (
    <div className="relative flex size-44 sm:size-52 items-center justify-center">
      {/* Outer ambient breathing aura */}
      <span
        className={cn(
          "absolute inset-0 rounded-full blur-2xl transition-all duration-700",
          isSpeaking && "bg-cyan-500/40 scale-110",
          isListening && "bg-emerald-500/35 scale-105",
          isThinking && "bg-purple-600/40 scale-100",
          isMuted && "bg-amber-500/30 scale-95",
          ringing && "bg-emerald-500/50 scale-110",
          !isSpeaking && !isListening && !isThinking && !isMuted && !ringing && "bg-blue-600/25",
        )}
      />

      {/* Concentric soundwave rings */}
      {(isSpeaking || ringing) && (
        <>
          <span className="ring-pulse absolute inset-4 rounded-full border border-cyan-400/50 bg-cyan-400/10" />
          <span className="ring-pulse-delay absolute inset-4 rounded-full border border-cyan-400/40 bg-cyan-400/5" />
        </>
      )}

      {isListening && (
        <>
          <span className="ring-pulse absolute inset-4 rounded-full border border-emerald-400/60 bg-emerald-400/10" />
          <span className="ring-pulse-delay absolute inset-4 rounded-full border border-emerald-400/40 bg-emerald-400/5" />
        </>
      )}

      {/* Center Sphere */}
      <div
        className={cn(
          "relative flex size-32 sm:size-36 items-center justify-center rounded-full bg-gradient-to-b from-white/95 to-slate-100 shadow-2xl transition-transform duration-500",
          ringing && "ring-shake ring-4 ring-emerald-400/80 shadow-emerald-500/50",
          isSpeaking && "ring-4 ring-cyan-400/70 shadow-cyan-500/40 scale-105",
          isListening && "ring-4 ring-emerald-400/70 shadow-emerald-500/40",
          isThinking && "ring-4 ring-purple-400/70 shadow-purple-500/40 animate-pulse",
          isMuted && "ring-4 ring-amber-400/70 shadow-amber-500/30 opacity-80",
        )}
      >
        <img src={logo} alt="Vistara AI" className="size-20 sm:size-24 object-contain filter drop-shadow-md" />

        {/* State icon overlay badge */}
        <span
          className={cn(
            "absolute -bottom-1 -right-1 flex size-9 items-center justify-center rounded-full border-2 border-[#091333] shadow-md",
            isSpeaking && "bg-cyan-500 text-white",
            isListening && "bg-emerald-500 text-white",
            isThinking && "bg-purple-600 text-white",
            isMuted && "bg-amber-500 text-white",
            ringing && "bg-emerald-500 text-white",
            !isSpeaking && !isListening && !isThinking && !isMuted && !ringing && "bg-blue-600 text-white",
          )}
        >
          {isMuted ? (
            <IoMicOff className="size-4" />
          ) : isSpeaking ? (
            <IoVolumeHighOutline className="size-4 animate-bounce" />
          ) : (
            <IoMic className="size-4" />
          )}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------- Equalizer Spectrum ------------------------------- */

function Equalizer({ active, tone = "cyan" }) {
  const heights = [0.3, 0.7, 1.0, 0.5, 0.9, 0.4, 0.8, 0.6, 0.2];
  const delays = [0.0, 0.15, 0.3, 0.45, 0.2, 0.35, 0.1, 0.25, 0.4];

  return (
    <div className="flex h-10 items-end justify-center gap-1.5" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-1.5 rounded-full transition-all duration-300",
            tone === "cyan" ? "bg-gradient-to-t from-cyan-400 to-emerald-300" : "bg-gradient-to-t from-purple-400 to-indigo-300",
            active ? "eq-bar shadow-sm shadow-cyan-400/50" : "h-2 opacity-30",
          )}
          style={active ? { height: `${h * 36}px`, animationDelay: `${delays[i]}s` } : { height: "6px" }}
        />
      ))}
    </div>
  );
}

/* ------------------------------- Circular Button ------------------------------- */

function CallRoundButton({ onClick, tone, icon: Icon, label, testid, active, size = "md" }) {
  const tones = {
    red: "bg-red-500 hover:bg-red-600 text-white shadow-red-900/40 ring-4 ring-red-500/20",
    green: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-900/40 ring-4 ring-emerald-500/20 animate-pulse",
    glass: active
      ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-900/40 ring-4 ring-amber-500/30"
      : "bg-white/10 hover:bg-white/20 text-white/90 backdrop-blur-md border border-white/10",
  };

  const sizes = {
    md: "size-16 sm:size-18",
    lg: "size-20",
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        data-testid={testid}
        className={cn(
          "flex items-center justify-center rounded-full shadow-xl transition-all duration-200 active:scale-95 cursor-pointer",
          sizes[size],
          tones[tone],
        )}
      >
        <Icon className={cn("size-7", tone === "red" && label !== "Decline" && "rotate-[135deg]")} />
      </button>
      <span className="text-xs font-medium text-white/80 select-none">{label}</span>
    </div>
  );
}

/* ------------------------------- Main Fullscreen Call Screen ------------------------------- */

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function CallScreen({ state, seconds, muted, request, strings, onAnswer, onDecline, onHangUp, onMute }) {
  const ringing = state === "RINGING";
  const statusText =
    {
      DIALING: strings.dialing,
      RINGING: strings.ringing,
      CONNECTING: strings.connecting,
      LISTENING: strings.listening,
      THINKING: strings.thinking,
      SPEAKING: strings.speaking,
      MUTED: strings.muted,
    }[state] || strings.connecting;

  const inCall = ["LISTENING", "THINKING", "SPEAKING", "MUTED"].includes(state);
  const property = request.property;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Real estate AI voice call"
      data-testid="call-screen"
      data-state={state}
      className="fixed inset-0 z-[60] flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#060b1e] via-[#091333] to-[#040713] text-white px-5 sm:px-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]"
    >
      {/* Ambient background glow dots */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 size-96 rounded-full bg-blue-600/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 size-80 rounded-full bg-cyan-600/15 blur-3xl" />

      {/* Top Header Bar: Property Context + Live Status */}
      <header className="relative z-10 flex flex-col items-center gap-1.5 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs backdrop-blur-md">
          <IoBusinessOutline className="size-3.5 text-cyan-400" />
          <span className="font-semibold text-white/95">{property?.siteName || "Vistara Real Estate"}</span>
          <span className="text-white/40">•</span>
          <span className="text-white/70">{property?.city || "Maharashtra"}</span>
        </div>

        <div className="mt-1 flex items-center gap-2 text-[11px] text-white/50">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span>Verified AI Voice Channel</span>
          <span>•</span>
          <span>Marathi & English Supported</span>
        </div>
      </header>

      {/* Center Section: Avatar Orb + Status + Timer + Visualizer */}
      <main className="relative z-10 my-auto flex flex-col items-center gap-5 text-center">
        <Avatar state={state} ringing={ringing} />

        <div className="space-y-1.5 max-w-sm">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-md">
            Vistara AI
          </h2>

          <div
            data-testid="call-status"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-cyan-200 backdrop-blur-md"
            aria-live="polite"
          >
            {state === "SPEAKING" && <IoVolumeHighOutline className="size-4 animate-pulse text-cyan-300" />}
            {state === "LISTENING" && <IoMic className="size-4 text-emerald-400 animate-pulse" />}
            {state === "THINKING" && <IoSparklesOutline className="size-4 text-purple-300 animate-spin" />}
            {state === "MUTED" && <IoMicOff className="size-4 text-amber-400" />}
            <span>{statusText}</span>
          </div>

          {inCall && (
            <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white/70" data-testid="call-timer">
              {fmt(seconds)}
            </p>
          )}
        </div>

        {/* Dynamic Sound Equalizer */}
        {inCall && <Equalizer active={state === "SPEAKING" || state === "LISTENING"} tone={state === "SPEAKING" ? "cyan" : "indigo"} />}

        {/* Real Estate Suggested Voice Prompts Chips */}
        {inCall && (
          <div className="mt-2 w-full max-w-md px-2">
            <p className="mb-2 text-[11px] font-medium tracking-wider uppercase text-white/40">
              You can ask out loud:
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/75 backdrop-blur-sm shadow-xs"
                >
                  {q.mr}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Controls Bar */}
      <footer className="relative z-10 mx-auto w-full max-w-sm pt-4">
        {ringing ? (
          <div className="flex items-center justify-around px-4">
            <CallRoundButton
              tone="red"
              size="lg"
              icon={IoCall}
              label={strings.decline}
              testid="decline-call"
              onClick={onDecline}
            />
            <CallRoundButton
              tone="green"
              size="lg"
              icon={IoCall}
              label={strings.accept}
              testid="accept-call"
              onClick={onAnswer}
            />
          </div>
        ) : state === "DIALING" ? (
          <div className="flex flex-col items-center gap-3">
            <CallRoundButton
              tone="red"
              size="lg"
              icon={IoCall}
              label={strings.cancel}
              testid="cancel-dial"
              onClick={onDecline}
            />
            <p className="text-xs text-white/50">{strings.dialing}</p>
          </div>
        ) : (
          <div className="flex items-center justify-around rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl shadow-2xl">
            <CallRoundButton
              tone="glass"
              active={muted}
              icon={muted ? IoMicOff : IoMic}
              label={muted ? strings.unmute : strings.mute}
              testid="mute-call"
              onClick={onMute}
            />
            <CallRoundButton
              tone="red"
              icon={IoCall}
              label={strings.end}
              testid="end-call"
              onClick={onHangUp}
            />
          </div>
        )}
      </footer>
    </div>
  );
}

/* ------------------------------- Incoming Call Dialog ------------------------------- */

function IncomingCallPopup({ request, strings, onAnswer, onDecline }) {
  const property = request.property;

  return (
    <Dialog open onOpenChange={(open) => !open && onDecline()}>
      <DialogContent
        showCloseButton={false}
        className="overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#0b1b4d] via-[#0a1640] to-[#060d26] p-6 text-white shadow-2xl sm:max-w-sm"
        data-testid="incoming-call-popup"
      >
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {strings.ringing || "Incoming Property Call"}
          </div>

          <div className="my-5">
            <Avatar state="RINGING" ringing />
          </div>

          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-2xl font-bold tracking-tight text-white">
              Vistara AI Assistant
            </DialogTitle>
            <p className="mt-1 text-sm font-semibold text-cyan-200">
              {property?.siteName}
            </p>
            <DialogDescription className="mt-1 text-xs text-white/60">
              {strings.acceptToTalk || "Tap pick up to speak with the property assistant"}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6 flex w-full items-center justify-around px-2">
            {/* Decline */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={onDecline}
                data-testid="decline-call"
                aria-label={strings.decline}
                className="flex size-16 items-center justify-center rounded-full bg-red-500 text-white shadow-lg shadow-red-900/40 transition hover:bg-red-600 active:scale-95 cursor-pointer"
              >
                <IoCall className="size-7 rotate-[135deg]" />
              </button>
              <span className="text-xs font-medium text-white/70">{strings.decline}</span>
            </div>

            {/* Accept */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={onAnswer}
                data-testid="accept-call"
                aria-label={strings.accept}
                className="relative flex size-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-900/50 transition hover:bg-emerald-600 active:scale-95 cursor-pointer"
              >
                <span className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping" />
                <IoCall className="relative size-7" />
              </button>
              <span className="text-xs font-semibold text-emerald-400">{strings.accept}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------- Call Ended Summary Card ------------------------------- */

function EndedCard({ outcome, error, seconds, request, strings, onClose, onRetry }) {
  const isError = Boolean(error);
  const message = isError
    ? error.message
    : outcome === "DECLINED"
    ? strings.declined
    : outcome === "MISSED"
    ? strings.missed
    : outcome === "COMPLETED"
    ? strings.thanks
    : strings.failed;
  const ok = !isError && outcome === "COMPLETED";

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl" data-testid="call-ended">
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <span
            className={cn(
              "flex size-14 items-center justify-center rounded-full ring-8",
              ok
                ? "bg-emerald-500/15 text-emerald-600 ring-emerald-500/10"
                : "bg-amber-500/15 text-amber-600 ring-amber-500/10",
            )}
          >
            {ok ? <IoCheckmarkCircle className="size-8" /> : <IoAlertCircle className="size-8" />}
          </span>

          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-xl font-bold tracking-tight">
              {isError ? "Connection Failed" : strings.endedTitle}
            </DialogTitle>
            {ok && seconds > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-mono text-xs font-semibold text-muted-foreground">
                <span>Duration:</span>
                <span className="text-foreground">{fmt(seconds)}</span>
              </div>
            )}
            <DialogDescription className="text-center text-sm leading-relaxed text-muted-foreground" data-testid="ended-message">
              {message}
            </DialogDescription>
          </DialogHeader>

          {ok && (
            <div className="w-full rounded-xl border border-border bg-muted/40 p-3.5 text-left text-xs space-y-1.5">
              <p className="font-semibold text-foreground flex items-center gap-1.5">
                <IoSparklesOutline className="text-primary" /> What happens next?
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Gemini AI has summarized your property questions and preferences. The project sales manager for{" "}
                <strong className="text-foreground">{request.property?.siteName}</strong> will reach out via phone/WhatsApp with
                verified brochures and site visit scheduling.
              </p>
            </div>
          )}

          <div className="mt-3 flex w-full gap-2">
            <Button variant="outline" className="h-11 flex-1 rounded-xl" onClick={onClose}>
              {strings.close}
            </Button>
            <Button className="h-11 flex-1 rounded-xl" onClick={onRetry}>
              {strings.again}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* --------------------------------- Assistant Provider --------------------------------- */

export function AssistantProvider({ children }) {
  const [request, setRequest] = useState(null); // {property, mode, leadToken?, lead?}
  const [phase, setPhase] = useState("idle"); // idle | form | dialing | ringing | call | ended
  const [callState, setCallState] = useState("CONNECTING");
  const [submitting, setSubmitting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [result, setResult] = useState({});
  const [lang, setLang] = useState("mr");
  const clientRef = useRef(null);
  const ringtone = useRef(new Ringtone());
  const strings = T[lang] || T.en;

  const stopRing = () => ringtone.current.stop();

  useEffect(() => {
    if (callState === "RINGING") ringtone.current.start();
    else stopRing();
  }, [callState]);

  useEffect(() => {
    if (!["LISTENING", "THINKING", "SPEAKING", "MUTED"].includes(callState)) return undefined;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [callState]);

  useEffect(() => {
    return () => {
      stopRing();
      clientRef.current?.hangUp();
    };
  }, []);

  // Leaving page mid-call must never leave dangling microphone
  useEffect(() => {
    const onHide = () => clientRef.current && !clientRef.current.ended && clientRef.current.hangUp();
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  const open = useCallback((req) => {
    setRequest(req);
    setPhase("form");
    setResult({});
  }, []);

  const close = useCallback(() => {
    stopRing();
    if (clientRef.current && !clientRef.current.ended) {
      clientRef.current.decline();
    }
    clientRef.current = null;
    setPhase("idle");
    setRequest(null);
    setSeconds(0);
    setMuted(false);
    setCallState("CONNECTING");
  }, []);

  const handleAnswer = useCallback(async () => {
    try {
      setPhase("call");
      await clientRef.current?.answer();
    } catch (err) {
      toast.error(micMessage(err));
    }
  }, []);

  const handleDecline = useCallback(() => {
    stopRing();
    clientRef.current?.decline();
    close();
  }, [close]);

  const handleCancelDialing = useCallback(() => {
    stopRing();
    clientRef.current?.decline();
    close();
    toast.info("Call request canceled.");
  }, [close]);

  const beginCall = useCallback(
    async (values) => {
      setSubmitting(true);
      setLang(values.language);
      try {
        const payload = {
          mode: request.mode,
          consent: true,
          cancelPrevious: true,
          propertyId: request.property._id,
          gender: values.gender,
          language: values.language,
          ...(request.leadToken
            ? { leadToken: request.leadToken }
            : {
                name: values.name,
                phone: values.phone,
                configuration: values.configuration || "",
                budget: values.budget || "",
                purpose: values.purpose,
              }),
        };
        const { data } = await aiService.createCall(payload);
        const call = data.data;

        const client = new CallClient({
          token: call.callToken,
          direction: call.direction,
          onEvent: (type, p) => {
            if (type === "state") {
              setCallState(p);
              if (p === "RINGING") setPhase("ringing");
            }
            if (type === "ended") {
              stopRing();
              setResult({ outcome: p.outcome, reason: p.reason, duration: p.duration });
              setPhase("ended");
            }
            if (type === "error") {
              stopRing();
              setResult({ error: p });
              setPhase("ended");
            }
            if (type === "notice" && p === "time_limit") toast.info(T[values.language]?.limit || T.en.limit);
          },
        });
        clientRef.current = client;
        setSeconds(0);
        setMuted(false);

        if (call.direction === "OUTBOUND") {
          setCallState("DIALING");
          setPhase("dialing");
        } else {
          setCallState("CONNECTING");
          setPhase("call");
        }

        await client.start();
      } catch (err) {
        clientRef.current = null;
        const msg = err?.response?.data?.message || micMessage(err);
        setResult({ error: { message: msg } });
        setPhase("ended");
      } finally {
        setSubmitting(false);
      }
    },
    [request],
  );

  const value = useMemo(() => ({ open }), [open]);

  return (
    <AssistantContext.Provider value={value}>
      {children}

      {/* Pre-Call Form Modal */}
      <Dialog open={phase === "form"} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg rounded-2xl p-6" data-testid="assistant-form">
          {request && (
            <AssistantForm
              key={`${request.mode}-${request.property?._id}`}
              request={request}
              onSubmit={beginCall}
              onClose={close}
              submitting={submitting}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Outbound Dialing floating badge */}
      {phase === "dialing" && request && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-primary/30 bg-card/95 px-4 py-3 text-card-foreground shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300"
        >
          <span className="relative flex size-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex size-3 rounded-full bg-primary" />
          </span>
          <div className="flex flex-col">
            <span className="text-xs font-semibold leading-tight text-foreground">
              {strings.dialing || "Vistara AI is connecting your call…"}
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              {request.property?.siteName}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleCancelDialing}
            className="ml-1 h-8 rounded-xl px-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {strings.cancel || "Cancel"}
          </Button>
        </div>
      )}

      {/* Incoming Call Dialog */}
      {phase === "ringing" && request && (
        <IncomingCallPopup
          request={request}
          strings={strings}
          onAnswer={handleAnswer}
          onDecline={handleDecline}
        />
      )}

      {/* Active Call Screen */}
      {phase === "call" && request && (
        <CallScreen
          state={callState}
          seconds={seconds}
          muted={muted}
          request={request}
          strings={strings}
          onAnswer={handleAnswer}
          onDecline={handleDecline}
          onHangUp={() => clientRef.current?.hangUp()}
          onMute={() => {
            const next = !muted;
            setMuted(next);
            clientRef.current?.setMuted(next);
          }}
        />
      )}

      {/* Call Ended Modal */}
      {phase === "ended" && request && (
        <EndedCard
          outcome={result.outcome}
          error={result.error}
          seconds={result.duration || seconds}
          request={request}
          strings={strings}
          onClose={close}
          onRetry={() => {
            setPhase("form");
            setResult({});
          }}
        />
      )}
    </AssistantContext.Provider>
  );
}

import { useEffect, useRef } from "react";
import {
  IoCall,
  IoMic,
  IoMicOff,
  IoCheckmarkCircle,
  IoAlertCircle,
  IoBusinessOutline,
  IoTimeOutline,
} from "react-icons/io5";
import logo from "@/assets/logo-mark.png";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useCallQuota } from "@/features/voice/callQuota";
import { HINTS, fmt } from "./voiceStrings";

export function QuotaBadge({ strings, tone = "light", className }) {
  const { remaining, limit } = useCallQuota();
  const empty = remaining === 0;
  return (
    <span
      data-testid="quota-badge"
      title={strings.callsLeft(remaining, limit)}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
        tone === "dark"
          ? empty
            ? "border-red-400/30 bg-red-500/10 text-red-200"
            : "border-white/15 bg-white/[0.06] text-white/80"
          : empty
            ? "border-destructive/30 bg-destructive/5 text-destructive"
            : "border-border bg-muted/50 text-muted-foreground",
        className,
      )}
    >
      <span className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: limit }, (_, i) => (
          <span
            key={i}
            className={cn(
              "size-1.5 rounded-full",
              i < remaining ? (tone === "dark" ? "bg-[#dfc288]" : "bg-accent") : tone === "dark" ? "bg-white/20" : "bg-foreground/15",
            )}
          />
        ))}
      </span>
      <span>{strings.callsLeft(remaining, limit)}</span>
    </span>
  );
}

const ORB_TONES = {
  SPEAKING: { ring: "ring-[#dfc288]/70", glow: "bg-[#dfc288]/30" },
  LISTENING: { ring: "ring-emerald-400/60", glow: "bg-emerald-400/25" },
  THINKING: { ring: "ring-sky-300/50", glow: "bg-sky-300/20" },
  MUTED: { ring: "ring-amber-400/60", glow: "bg-amber-400/20" },
  RINGING: { ring: "ring-emerald-400/70", glow: "bg-emerald-400/30" },
  DEFAULT: { ring: "ring-white/25", glow: "bg-white/10" },
};

export function Orb({ state, getLevels, className }) {
  const orbRef = useRef(null);
  const tone = ORB_TONES[state] || ORB_TONES.DEFAULT;

  useEffect(() => {
    if (!getLevels) return undefined;
    let raf = 0;
    const loop = () => {
      const { ai, user } = getLevels();
      const el = orbRef.current;
      if (el) {
        el.style.setProperty("--ai", ai.toFixed(3));
        el.style.setProperty("--user", user.toFixed(3));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [getLevels]);

  const ringing = state === "RINGING";
  return (
    <div ref={orbRef} className={cn("relative grid place-items-center", className)} style={{ "--ai": 0, "--user": 0 }}>
      <span
        className={cn("absolute inset-[-14%] rounded-full blur-2xl transition-colors duration-500", tone.glow)}
        style={{ transform: "scale(calc(1 + var(--ai) * 0.35 + var(--user) * 0.2))" }}
      />
      {(state === "SPEAKING" || state === "LISTENING" || ringing) && (
        <>
          <span className={cn("ring-pulse absolute inset-[10%] rounded-full ring-1", tone.ring)} />
          <span className={cn("ring-pulse-delay absolute inset-[10%] rounded-full ring-1", tone.ring)} />
        </>
      )}
      <div
        className={cn(
          "relative grid size-[62%] place-items-center rounded-full bg-white shadow-2xl ring-4 transition-[box-shadow] duration-300",
          tone.ring,
          ringing && "ring-shake",
          state === "THINKING" && "animate-pulse",
          state === "MUTED" && "opacity-80",
        )}
        style={{ transform: "scale(calc(1 + var(--ai) * 0.12))" }}
      >
        <img src={logo} alt="" className="size-[62%] object-contain" />
      </div>
    </div>
  );
}

function Bars({ active, className }) {
  const delays = [0, 0.18, 0.08, 0.3, 0.12, 0.26, 0.04];
  return (
    <div className={cn("flex h-8 items-center justify-center gap-1.5", className)} aria-hidden="true">
      {delays.map((d, i) => (
        <span
          key={i}
          className={cn("w-1 rounded-full bg-[#dfc288] transition-opacity", active ? "sound-wave opacity-90" : "h-1.5 opacity-25")}
          style={active ? { animationDelay: `${d}s` } : undefined}
        />
      ))}
    </div>
  );
}

function RoundButton({ onClick, tone, label, testid, children, pressed }) {
  const tones = {
    red: "bg-red-500 text-white hover:bg-red-600 shadow-red-950/40",
    green: "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-950/40",
    glass: pressed
      ? "bg-amber-400 text-slate-900 hover:bg-amber-300 shadow-black/30"
      : "bg-white/10 text-white hover:bg-white/20 border border-white/10 shadow-black/30",
  };
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={pressed}
        data-testid={testid}
        className={cn(
          "grid size-16 cursor-pointer place-items-center rounded-full shadow-xl transition active:scale-95 sm:size-[4.5rem]",
          tones[tone],
        )}
      >
        {children}
      </button>
      <span className="text-xs font-medium text-white/80 select-none">{label}</span>
    </div>
  );
}

export function CallScreen({ state, seconds, muted, request, strings, lang, getLevels, onHangUp, onMute, onCancelDial }) {
  const inCall = ["LISTENING", "THINKING", "SPEAKING", "MUTED"].includes(state);
  const dialing = state === "DIALING";
  const property = request.property;
  const status =
    {
      DIALING: strings.dialing,
      CONNECTING: strings.connecting,
      LISTENING: strings.listening,
      THINKING: strings.thinking,
      SPEAKING: strings.speaking,
      MUTED: strings.muted,
    }[state] || strings.connecting;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Vistara AI voice call"
      data-testid="call-screen"
      data-state={state}
      className="fixed inset-0 z-[60] flex h-dvh flex-col overflow-y-auto bg-[#0b0f1a] text-white"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(184,147,80,0.16),transparent)]" />

      <div className="relative mx-auto flex min-h-full w-full max-w-md flex-1 flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs">
            <IoBusinessOutline className="size-3.5 shrink-0 text-[#dfc288]" />
            <span className="truncate font-semibold">{property?.siteName || "Vistara AI"}</span>
            {property?.city && <span className="shrink-0 text-white/50">· {property.city}</span>}
          </div>
          <QuotaBadge strings={strings} tone="dark" />
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-4 py-4 text-center">
          <Orb state={state} getLevels={inCall ? getLevels : undefined} className="size-52 sm:size-60 [@media(max-height:600px)]:size-36" />

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">Vistara AI</h2>
            <p
              data-testid="call-status"
              aria-live="polite"
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium",
                state === "MUTED" ? "bg-amber-400/15 text-amber-200" : "bg-white/10 text-white/90",
              )}
            >
              {state === "MUTED" ? <IoMicOff className="size-4" /> : state === "LISTENING" ? <IoMic className="size-4 text-emerald-300" /> : null}
              {status}
            </p>
            {inCall ? (
              <p className="flex items-center justify-center gap-1.5 font-mono text-sm tabular-nums text-white/60" data-testid="call-timer">
                <IoTimeOutline className="size-4" />
                {fmt(seconds)}
              </p>
            ) : null}
          </div>

          {inCall && <Bars active={state === "SPEAKING"} />}

          {inCall && (
            <div className="w-full [@media(max-height:700px)]:hidden">
              <p className="mb-2 text-[11px] font-medium tracking-wider text-white/40 uppercase">Try saying</p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {(HINTS[lang] || HINTS.mr).map((q) => (
                  <span key={q} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-white/70">
                    {q}
                  </span>
                ))}
              </div>
            </div>
          )}
        </main>

        <footer className="pt-2">
          {dialing ? (
            <div className="flex justify-center">
              <RoundButton tone="red" label={strings.cancel} testid="cancel-dial" onClick={onCancelDial}>
                <IoCall className="size-7 rotate-[135deg]" />
              </RoundButton>
            </div>
          ) : (
            <div className="mx-auto flex max-w-xs items-start justify-around rounded-3xl border border-white/10 bg-white/[0.05] px-4 py-4">
              <RoundButton tone="glass" pressed={muted} label={muted ? strings.unmute : strings.mute} testid="mute-call" onClick={onMute}>
                {muted ? <IoMicOff className="size-7" /> : <IoMic className="size-7" />}
              </RoundButton>
              <RoundButton tone="red" label={strings.end} testid="end-call" onClick={onHangUp}>
                <IoCall className="size-7 rotate-[135deg]" />
              </RoundButton>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}

export function IncomingCall({ request, strings, onAnswer, onDecline }) {
  const property = request.property;
  return (
    <Dialog open onOpenChange={(open) => !open && onDecline()}>
      <DialogContent
        showCloseButton={false}
        data-testid="incoming-call-popup"
        className="gap-0 overflow-hidden rounded-3xl border-white/10 bg-[#0b0f1a] p-6 text-white shadow-2xl sm:max-w-sm"
      >
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {strings.ringing}
          </span>

          <Orb state="RINGING" className="my-5 size-44" />

          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-xl font-bold text-white">Vistara AI</DialogTitle>
            {property?.siteName && <p className="text-sm font-medium text-[#dfc288]">{property.siteName}</p>}
            <DialogDescription className="text-xs text-white/60">{strings.acceptToTalk}</DialogDescription>
          </DialogHeader>

          <div className="mt-6 flex w-full items-start justify-around">
            <RoundButton tone="red" label={strings.decline} testid="decline-call" onClick={onDecline}>
              <IoCall className="size-7 rotate-[135deg]" />
            </RoundButton>
            <RoundButton tone="green" label={strings.accept} testid="accept-call" onClick={onAnswer}>
              <IoCall className="size-7" />
            </RoundButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function EndedCard({ outcome, error, seconds, request, strings, onClose, onRetry }) {
  const { remaining } = useCallQuota();
  const isError = Boolean(error);
  const ok = !isError && outcome === "COMPLETED";
  const message = isError
    ? error.message
    : { DECLINED: strings.declined, MISSED: strings.missed, COMPLETED: strings.thanks }[outcome] || strings.failed;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-md" data-testid="call-ended">
        <div className="flex flex-col items-center gap-3 text-center">
          <span
            className={cn(
              "grid size-14 place-items-center rounded-full ring-8",
              ok ? "bg-emerald-500/15 text-emerald-600 ring-emerald-500/10" : "bg-amber-500/15 text-amber-600 ring-amber-500/10",
            )}
          >
            {ok ? <IoCheckmarkCircle className="size-8" /> : <IoAlertCircle className="size-8" />}
          </span>

          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-xl font-bold tracking-tight">{isError ? "We couldn't connect" : strings.endedTitle}</DialogTitle>
            {ok && seconds > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 font-mono text-xs font-semibold text-muted-foreground">
                <IoTimeOutline className="size-3.5" /> {fmt(seconds)}
              </span>
            )}
            <DialogDescription className="text-center text-sm leading-relaxed" data-testid="ended-message">
              {message}
            </DialogDescription>
          </DialogHeader>

          {ok && request.property?.siteName && (
            <p className="w-full rounded-xl border border-border bg-muted/40 p-3 text-left text-xs leading-relaxed text-muted-foreground">
              The sales team for <strong className="text-foreground">{request.property.siteName}</strong> will review your conversation and
              contact you with details and site-visit options.
            </p>
          )}

          <QuotaBadge strings={strings} />

          <div className="mt-1 flex w-full gap-2">
            <Button variant="outline" className="h-11 flex-1 rounded-xl" onClick={onClose}>
              {strings.close}
            </Button>
            {remaining > 0 && (
              <Button className="h-11 flex-1 rounded-xl" onClick={onRetry}>
                {strings.again}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

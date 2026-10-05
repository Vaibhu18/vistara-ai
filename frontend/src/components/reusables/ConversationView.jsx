import { IoSparklesOutline, IoHelpCircleOutline } from "react-icons/io5";
import { Section, KeyValue } from "./Drawer";
import { CallStatusPill, Pill, TemperaturePill, formatDateTime, formatDuration } from "./index";
import { cn } from "@/lib/utils";

/** Chat-style transcript (staff only - customers never see this). */
export function Transcript({ messages = [], customerName = "Customer" }) {
  if (!messages.length) return <p className="rounded-lg bg-muted px-3 py-4 text-center text-sm text-muted-foreground">No transcript was captured for this call.</p>;
  return (
    <ol className="space-y-3" data-testid="transcript">
      {messages.map((m, i) => (
        <li key={i} className={cn("flex flex-col", m.speaker === "USER" ? "items-end" : "items-start")}>
          <span className="mb-0.5 text-[11px] text-muted-foreground">{m.speaker === "USER" ? customerName : "Vistara AI"} · {new Date(m.timestamp).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" })}</span>
          <p className={cn("max-w-[88%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed", m.speaker === "USER" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted")}>{m.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Summary + structured data + explainable score for one conversation. */
export function ConversationDetails({ conversation: c, onRegenerate, regenerating }) {
  const name = c.leadId?.name || "Customer";
  const pending = c.status === "COMPLETED" && c.summaryStatus === "PENDING";
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <CallStatusPill status={c.status} />
        <Pill tone="neutral">{c.direction === "OUTBOUND" ? "AI called customer" : "Customer called AI"}</Pill>
        <Pill tone="neutral">{{ mr: "मराठी", hi: "हिंदी", en: "English" }[c.language] || c.language}</Pill>
        {c.leadTemperature && <TemperaturePill temperature={c.leadTemperature} score={c.leadScore} />}
      </div>
      <KeyValue items={[["Started", formatDateTime(c.startedAt || c.requestedAt)], ["Duration", formatDuration(c.duration)], ["Ended because", c.endReason?.replaceAll("_", " ").toLowerCase()], ["Property", c.propertyId?.siteName]]} />

      <Section title="AI summary">
        {pending ? <p className="rounded-lg bg-muted px-3 py-3 text-sm text-muted-foreground">The summary is being generated…</p>
          : c.summaryStatus === "FAILED" ? (
            <div className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-3 text-sm">
              The automatic summary could not be generated. The transcript below is saved.
              {onRegenerate && <button onClick={onRegenerate} disabled={regenerating} className="ml-2 font-medium text-primary hover:underline">{regenerating ? "Retrying…" : "Retry"}</button>}
            </div>
          ) : <p className="flex gap-2 text-sm leading-relaxed"><IoSparklesOutline className="mt-0.5 size-4 shrink-0 text-primary" />{c.summary || "No summary for this call."}</p>}
      </Section>

      {c.summaryStatus === "DONE" && (
        <>
          <KeyValue items={[["Interested in", c.interestedConfiguration], ["Budget", c.budget], ["Purpose", c.purpose], ["Buying timeline", c.buyingTimeline], ["Site visit", c.siteVisitInterested ? `Yes${c.preferredVisitDate ? ` · ${c.preferredVisitDate}` : ""}` : "Not requested"]]} />
          {c.nextAction && <Section title="Suggested next action"><p className="rounded-lg bg-primary/5 px-3 py-2.5 text-sm font-medium">{c.nextAction}</p></Section>}
          {c.unansweredQuestions?.length > 0 && (
            <Section title="Questions the AI couldn't answer — please follow up">
              <ul className="space-y-1.5 text-sm">{c.unansweredQuestions.map((q) => <li key={q} className="flex gap-2"><IoHelpCircleOutline className="mt-0.5 size-4 shrink-0 text-amber-600" />{q}</li>)}</ul>
            </Section>
          )}
          {c.scoreReasons?.length > 0 && (
            <Section title={`Lead score ${c.leadScore}/100`}>
              <ul className="space-y-1 text-sm text-muted-foreground">{c.scoreReasons.map((r) => <li key={r}>{r}</li>)}</ul>
            </Section>
          )}
        </>
      )}

      <Section title="Transcript"><Transcript messages={c.messages} customerName={name.split(" ")[0]} /></Section>
    </div>
  );
}

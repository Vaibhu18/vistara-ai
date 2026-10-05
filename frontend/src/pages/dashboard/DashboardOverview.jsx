import { useAsync } from "@/hooks/useAsync";
import { Link } from "react-router-dom";
import {
  IoBusinessOutline,
  IoPeopleOutline,
  IoSparklesOutline,
  IoFlameOutline,
  IoCallOutline,
  IoCalendarOutline,
  IoPersonOutline,
  IoChatbubblesOutline,
  IoArrowForward,
  IoChevronForward,
} from "react-icons/io5";
import { PageHeader } from "@/components/layout/DashboardLayout";
import {
  ErrorState,
  LeadStatusPill,
  PageLoader,
  Stat,
  TemperaturePill,
  CallStatusPill,
  formatDateTime,
  LEAD_STATUS_OPTIONS,
} from "@/components/reusables";
import { useAuth } from "@/features/auth/authContext";
import { dashboardService } from "@/services/dashboard.service";

function Bars({ rows, total }) {
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => {
        const pct = total ? Math.round((r.value / total) * 100) : 0;
        return (
          <li key={r.label} className="space-y-1">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="font-medium text-foreground">{r.label}</span>
              <span className="font-semibold text-muted-foreground tabular-nums">
                {r.value} <span className="text-[11px] text-muted-foreground/60 font-normal">({pct}%)</span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${r.color || "bg-primary"}`}
                style={{ width: `${total ? Math.max(r.value ? 4 : 0, pct) : 0}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function DashboardOverview() {
  const { user, isAdmin } = useAuth();
  const { data, error, loading, reload } = useAsync(
    () => dashboardService.getStats().then((r) => r.data.data),
    [],
  );

  if (loading && !data) return <PageLoader label="Loading executive metrics…" />;
  if (error && !data) return <ErrorState message="We couldn't load the dashboard." onRetry={reload} />;

  const { stats: s, leadsByStatus, leadsByTemperature, callOutcomes, recentLeads, recentConversations } = data;
  const pipeline = LEAD_STATUS_OPTIONS.map((o) => ({ label: o.label, value: leadsByStatus[o.value] || 0 }));
  const temps = [
    { label: "Hot (Score 80–100)", value: leadsByTemperature.HOT || 0, color: "bg-red-500" },
    { label: "Warm (Score 50–79)", value: leadsByTemperature.WARM || 0, color: "bg-amber-500" },
    { label: "Cold (Score 0–49)", value: leadsByTemperature.COLD || 0, color: "bg-slate-400" },
    { label: "Unscored Enquiries", value: leadsByTemperature.unscored || 0, color: "bg-muted-foreground/40" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description={
          isAdmin
            ? "Live executive view of residential property inventory, lead scoring, and bilingual AI calls."
            : "Your assigned property leads and AI follow-up requests."
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isAdmin ? (
          <>
            <Stat label="Active Properties" value={s.activeProperties} hint={`${s.totalProperties} total listed`} icon={IoBusinessOutline} />
            <Stat label="Total Customer Leads" value={s.totalLeads} hint={`${s.newLeads} new enquiries`} icon={IoPeopleOutline} />
            <Stat label="Hot Qualified Leads" value={s.hotLeads} icon={IoFlameOutline} tone="red" />
            <Stat label="AI Voice Conversations" value={s.aiConversations} hint={`${s.completedConversations} completed`} icon={IoSparklesOutline} tone="violet" />
          </>
        ) : (
          <>
            <Stat label="Assigned to Me" value={s.assignedToMe} icon={IoPersonOutline} />
            <Stat label="New Leads" value={s.newLeads} icon={IoPeopleOutline} />
            <Stat label="Hot Leads" value={s.hotLeads} icon={IoFlameOutline} tone="red" />
            <Stat label="Follow-ups Due" value={s.followUps} icon={IoCallOutline} tone="amber" />
          </>
        )}
        <Stat label="Site Visits Booked" value={s.siteVisits} icon={IoCalendarOutline} tone="green" />
        {!isAdmin && <Stat label="AI Voice Calls" value={s.aiConversations} icon={IoSparklesOutline} tone="violet" />}
      </div>

      {/* Performance Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card-elevated rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-border/60 mb-4">
            <h3 className="font-bold text-base text-foreground">Lead Pipeline</h3>
            <span className="text-xs font-semibold text-muted-foreground">{s.totalLeads} Total</span>
          </div>
          <Bars rows={pipeline} total={s.totalLeads} />
        </section>

        <section className="card-elevated rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-border/60 mb-4">
            <h3 className="font-bold text-base text-foreground">Lead Temperature</h3>
            <span className="text-xs font-semibold text-muted-foreground">Gemini AI Scored</span>
          </div>
          <Bars rows={temps} total={s.totalLeads} />
        </section>

        <section className="card-elevated rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-border/60 mb-4">
            <h3 className="font-bold text-base text-foreground">AI Voice Call Outcomes</h3>
            <span className="text-xs font-semibold text-muted-foreground">{s.aiConversations} Total</span>
          </div>
          <Bars
            total={callOutcomes.inbound + callOutcomes.outbound + callOutcomes.declined + callOutcomes.missed}
            rows={[
              { label: "Customer Inbound Call", value: callOutcomes.inbound },
              { label: "AI Outbound Callback", value: callOutcomes.outbound, color: "bg-indigo-600" },
              { label: "Declined Call", value: callOutcomes.declined, color: "bg-amber-500" },
              { label: "Missed / No Answer", value: callOutcomes.missed, color: "bg-muted-foreground/50" },
            ]}
          />
        </section>
      </div>

      {/* Recent Activity Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Leads */}
        <section className="card-elevated rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-muted/20">
            <div>
              <h3 className="font-bold text-foreground">Recent Customer Leads</h3>
              <p className="text-xs text-muted-foreground">Inquiries from verified residential projects</p>
            </div>
            <Link
              to="/dashboard/leads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View all</span>
              <IoArrowForward className="size-3" />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-muted-foreground">No leads recorded yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recentLeads.map((l) => (
                <li key={l._id} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-xs">
                      {l.name?.[0]?.toUpperCase() || "L"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{l.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {l.propertyId?.siteName} · {formatDateTime(l.createdAt)}
                      </p>
                    </div>
                  </div>
                  <LeadStatusPill status={l.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent AI Calls */}
        <section className="card-elevated rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-muted/20">
            <div>
              <h3 className="font-bold text-foreground">Recent Voice Conversations</h3>
              <p className="text-xs text-muted-foreground">Transcripts scored by Gemini AI</p>
            </div>
            <Link
              to="/dashboard/conversations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View all</span>
              <IoArrowForward className="size-3" />
            </Link>
          </div>

          {recentConversations.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">
              <IoChatbubblesOutline className="mx-auto mb-2 size-6 opacity-40" />
              <span>No AI conversations recorded yet.</span>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentConversations.map((c) => (
                <li key={c._id} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                      <IoSparklesOutline className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{c.leadId?.name || "Customer"}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.propertyId?.siteName} · {formatDateTime(c.startedAt || c.requestedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TemperaturePill temperature={c.leadTemperature} score={c.leadScore} />
                    <CallStatusPill status={c.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

import { useAsync } from "@/hooks/useAsync";
import { Link } from "react-router-dom";
import {
  Building2,
  Users,
  Flame,
  PhoneCall,
  Calendar,
  Sparkles,
  ArrowRight,
  MessageSquare,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/layout/DashboardLayout";
import { KpiCard } from "@/components/dashboard/KpiCard";
import DashCard from "@/components/dashboard/DashCard";
import {
  ErrorState,
  LeadStatusPill,
  PageLoader,
  TemperaturePill,
  CallStatusPill,
  formatDateTime,
  LEAD_STATUS_OPTIONS,
} from "@/components/reusables";
import { useAuth } from "@/features/auth/authContext";
import { dashboardService } from "@/services/dashboard.service";

function MetricBars({ rows, total }) {
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => {
        const pct = total ? Math.round((r.value / total) * 100) : 0;
        return (
          <li key={r.label} className="space-y-1.5">
            <div className="flex justify-between text-xs sm:text-[13px]">
              <span className="font-semibold text-foreground">{r.label}</span>
              <span className="font-bold text-muted-foreground tabular-nums">
                {r.value}{" "}
                <span className="text-[11px] text-muted-foreground/70 font-normal">
                  ({pct}%)
                </span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  r.color || "bg-primary"
                }`}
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

  const {
    stats: s,
    leadsByStatus,
    leadsByTemperature,
    callOutcomes,
    recentLeads,
    recentConversations,
  } = data;

  const pipeline = LEAD_STATUS_OPTIONS.map((o) => ({
    label: o.label,
    value: leadsByStatus[o.value] || 0,
    color:
      o.value === "CONVERTED"
        ? "bg-emerald-500"
        : o.value === "SITE_VISIT"
          ? "bg-cyan-500"
          : o.value === "NEW"
            ? "bg-primary"
            : undefined,
  }));

  const temps = [
    { label: "Hot (Score 80–100)", value: leadsByTemperature.HOT || 0, color: "bg-red-500" },
    { label: "Warm (Score 50–79)", value: leadsByTemperature.WARM || 0, color: "bg-amber-500" },
    { label: "Cold (Score 0–49)", value: leadsByTemperature.COLD || 0, color: "bg-slate-400" },
    { label: "Unscored Enquiries", value: leadsByTemperature.unscored || 0, color: "bg-muted-foreground/40" },
  ];

  const totalCalls =
    callOutcomes.inbound + callOutcomes.outbound + callOutcomes.declined + callOutcomes.missed;

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description={
          isAdmin
            ? "Live executive view of property inventory, real estate lead scoring, and bilingual AI voice calls."
            : "Your assigned property leads and AI follow-up requests."
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {isAdmin ? (
          <>
            <KpiCard
              label="Active Properties"
              value={s.activeProperties}
              hint={`${s.totalProperties} total listed`}
              icon={Building2}
              href="/dashboard/properties"
            />
            <KpiCard
              label="Customer Leads"
              value={s.totalLeads}
              hint={`${s.newLeads} new inquiries`}
              icon={Users}
              href="/dashboard/leads"
            />
            <KpiCard
              label="Hot Qualified Leads"
              value={s.hotLeads}
              hint="Score 80–100"
              icon={Flame}
              tone="negative"
              href="/dashboard/leads?temperature=HOT"
            />
            <KpiCard
              label="AI Voice Calls"
              value={s.aiConversations}
              hint={`${s.completedConversations} completed`}
              icon={PhoneCall}
              tone="primary"
              href="/dashboard/conversations"
            />
          </>
        ) : (
          <>
            <KpiCard
              label="Assigned to Me"
              value={s.assignedToMe}
              icon={UserCheck}
              href="/dashboard/leads"
            />
            <KpiCard
              label="New Enquiries"
              value={s.newLeads}
              icon={Users}
              href="/dashboard/leads?status=NEW"
            />
            <KpiCard
              label="Hot Leads"
              value={s.hotLeads}
              icon={Flame}
              tone="negative"
              href="/dashboard/leads?temperature=HOT"
            />
            <KpiCard
              label="Follow-ups Due"
              value={s.followUps}
              icon={PhoneCall}
              tone="warning"
              href="/dashboard/leads?status=FOLLOW_UP"
            />
          </>
        )}
      </div>

      {/* Secondary Metrics Strip */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3">
        <KpiCard
          label="Site Visits Booked"
          value={s.siteVisits}
          caption="Scheduled customer property walk-throughs"
          icon={Calendar}
          tone="positive"
        />
        <KpiCard
          label="AI Engine Utilization"
          value={`${s.aiConversations > 0 ? Math.round((s.completedConversations / s.aiConversations) * 100) : 100}%`}
          caption="Completed voice calls without dropout"
          icon={Sparkles}
          tone="primary"
        />
        <KpiCard
          label="Pipeline Conversion"
          value={`${s.totalLeads > 0 ? Math.round((s.siteVisits / s.totalLeads) * 100) : 0}%`}
          caption="Leads advancing to site visits"
          icon={TrendingUp}
          className="col-span-2 md:col-span-1"
        />
      </div>

      {/* Performance Analytics Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        <DashCard
          title="Lead Pipeline"
          subtitle={`${s.totalLeads} Total Customer Inquiries`}
          href="/dashboard/leads"
        >
          <MetricBars rows={pipeline} total={s.totalLeads} />
        </DashCard>

        <DashCard
          title="Lead Temperature"
          subtitle="AI Voice Scored & Categorized"
          href="/dashboard/leads"
        >
          <MetricBars rows={temps} total={s.totalLeads} />
        </DashCard>

        <DashCard
          title="AI Voice Call Outcomes"
          subtitle={`${s.aiConversations} Total recorded calls`}
          href="/dashboard/conversations"
        >
          <MetricBars
            total={totalCalls}
            rows={[
              { label: "Customer Inbound Call", value: callOutcomes.inbound, color: "bg-primary" },
              { label: "AI Outbound Callback", value: callOutcomes.outbound, color: "bg-cyan-500" },
              { label: "Declined Call", value: callOutcomes.declined, color: "bg-amber-500" },
              { label: "Missed / No Answer", value: callOutcomes.missed, color: "bg-muted-foreground/50" },
            ]}
          />
        </DashCard>
      </div>

      {/* Recent Activity Section */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Recent Leads */}
        <DashCard
          title="Recent Customer Leads"
          subtitle="Inquiries from verified residential projects"
          href="/dashboard/leads"
          isEmpty={recentLeads.length === 0}
          emptyTitle="No leads recorded yet"
          emptyHint="Customer inquiries from properties will appear here."
        >
          <ul className="-mx-4 -my-4 sm:-mx-5 sm:-my-5 divide-y divide-border">
            {recentLeads.map((l) => (
              <li
                key={l._id}
                className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-xs ring-1 ring-primary/20">
                    {l.name?.[0]?.toUpperCase() || "L"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-bold text-foreground">
                      {l.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {l.propertyId?.siteName} · {formatDateTime(l.createdAt)}
                    </p>
                  </div>
                </div>
                <LeadStatusPill status={l.status} />
              </li>
            ))}
          </ul>
        </DashCard>

        {/* Recent AI Voice Calls */}
        <DashCard
          title="Recent Voice Conversations"
          subtitle="Transcripts scored by Gemini AI"
          href="/dashboard/conversations"
          isEmpty={recentConversations.length === 0}
          emptyTitle="No AI conversations recorded yet"
          emptyHint="Conversations with the bilingual voice AI will appear here."
        >
          <ul className="-mx-4 -my-4 sm:-mx-5 sm:-my-5 divide-y divide-border">
            {recentConversations.map((c) => (
              <li
                key={c._id}
                className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold text-xs ring-1 ring-cyan-500/20">
                    <Sparkles className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-bold text-foreground">
                      {c.leadId?.name || "Customer"}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {c.propertyId?.siteName} · {formatDateTime(c.startedAt || c.requestedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <TemperaturePill temperature={c.leadTemperature} score={c.leadScore} />
                  <CallStatusPill status={c.status} />
                </div>
              </li>
            ))}
          </ul>
        </DashCard>
      </div>
    </div>
  );
}

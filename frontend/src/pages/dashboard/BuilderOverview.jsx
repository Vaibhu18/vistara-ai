import { useAsync } from "@/hooks/useAsync";
import { Link } from "react-router-dom";
import {
  IoBusinessOutline,
  IoPeopleOutline,
  IoCallOutline,
  IoFlameOutline,
  IoShieldCheckmarkOutline,
  IoSparklesOutline,
  IoCheckmarkCircle,
  IoLockClosedOutline,
  IoArrowForward,
} from "react-icons/io5";
import { PageHeader } from "@/components/layout/DashboardLayout";
import {
  CallStatusPill,
  EmptyState,
  LeadStatusPill,
  TemperaturePill,
  formatDateTime,
  formatDuration,
} from "@/components/reusables";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/authContext";
import { dashboardService } from "@/services/dashboard.service";

export default function BuilderOverview() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(
    () => dashboardService.getStats().then((r) => r.data.data),
    []
  );

  const stats = data?.stats || {};
  const recentLeads = data?.recentLeads || [];
  const recentConversations = data?.recentConversations || [];
  const leadsByTemp = data?.leadsByTemperature || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              Developer Portal
            </span>
            {user?.reraNumber && (
              <span className="text-xs font-mono text-muted-foreground">
                RERA: {user.reraNumber}
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {user?.companyName || user?.name || "Builder Dashboard"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Live inventory analytics, customer demand insights, and AI voice conversation transcripts for your developments.
          </p>
        </div>

        <Button asChild variant="outline" className="rounded-xl h-10 text-xs font-semibold">
          <Link to="/dashboard/properties">View Listed Projects</Link>
        </Button>
      </div>

      {/* Privacy Protection Notice Banner */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <IoShieldCheckmarkOutline className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              Vistara Concierge Privacy Shield Active
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <IoCheckmarkCircle className="size-3" /> Zero Broker Leakage
              </span>
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed max-w-2xl">
              Customer phone numbers and direct contact details are managed exclusively by Vistara AI concierge officers to verify physical site visits and maintain platform integrity. You receive full visibility into buyer requirements, budgets, and conversation dialogues.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Your Properties</span>
            <IoBusinessOutline className="size-5 text-primary" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-foreground">
              {loading ? "…" : stats.totalProperties || 0}
            </span>
            <span className="text-xs text-muted-foreground">
              ({stats.activeProperties || 0} active)
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Developments listed on platform</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Interested Buyers</span>
            <IoPeopleOutline className="size-5 text-accent" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-foreground">
              {loading ? "…" : stats.totalLeads || 0}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              +{stats.newLeads || 0} new
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Direct property inquiries received</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">AI Voice Concierge</span>
            <IoCallOutline className="size-5 text-primary" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-foreground">
              {loading ? "…" : stats.aiConversations || 0}
            </span>
            <span className="text-xs text-muted-foreground">
              ({stats.completedConversations || 0} completed)
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">24/7 Marathi voice interactions</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">High Intent Buyers</span>
            <IoFlameOutline className="size-5 text-amber-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-foreground">
              {loading ? "…" : stats.hotLeads || 0}
            </span>
            <span className="text-xs font-semibold text-amber-600">
              Hot Prospects
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Matching budget & ready timeline</p>
        </div>
      </div>

      {/* Two Column Grid: Interested Customers & AI Voice Transcripts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Inquiries with Masked Contacts */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="font-bold text-foreground text-base">Recent Interested Buyers</h3>
                <p className="text-xs text-muted-foreground">Buyers looking at your development inventory</p>
              </div>
              <Button asChild variant="ghost" size="xs" className="gap-1 text-xs text-primary">
                <Link to="/dashboard/leads">
                  View All <IoArrowForward className="size-3" />
                </Link>
              </Button>
            </div>

            <div className="mt-4 divide-y divide-border/60">
              {recentLeads.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No buyer inquiries received yet.
                </div>
              ) : (
                recentLeads.slice(0, 5).map((l) => (
                  <div key={l._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-foreground">{l.name}</span>
                        {l.leadTemperature && (
                          <TemperaturePill temperature={l.leadTemperature} score={l.leadScore} />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        {l.configuration && (
                          <span className="font-medium text-foreground">{l.configuration}</span>
                        )}
                        {l.budget && <span>· Budget: {l.budget}</span>}
                        {l.propertyId?.siteName && (
                          <span>· Project: {l.propertyId.siteName}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-mono">
                        <IoLockClosedOutline className="size-3 text-primary" />
                        <span>Contact: {l.phone}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <LeadStatusPill status={l.status} />
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {formatDateTime(l.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 mt-auto border-t border-border/60">
            <Button asChild className="w-full h-9 rounded-xl text-xs font-semibold" variant="outline">
              <Link to="/dashboard/leads">Review All Buyer Demands</Link>
            </Button>
          </div>
        </div>

        {/* Recent AI Voice Conversations */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="font-bold text-foreground text-base">AI Voice Concierge Calls</h3>
                <p className="text-xs text-muted-foreground">Bilingual voice conversations with customers</p>
              </div>
              <Button asChild variant="ghost" size="xs" className="gap-1 text-xs text-primary">
                <Link to="/dashboard/conversations">
                  View All <IoArrowForward className="size-3" />
                </Link>
              </Button>
            </div>

            <div className="mt-4 divide-y divide-border/60">
              {recentConversations.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No voice calls recorded yet.
                </div>
              ) : (
                recentConversations.slice(0, 5).map((c) => (
                  <div key={c._id} className="py-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {c.leadId?.name || "Customer"}
                        </span>
                        <CallStatusPill status={c.status} />
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {formatDateTime(c.startedAt || c.requestedAt)}
                      </span>
                    </div>

                    {c.summary ? (
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex items-start gap-1.5 bg-muted/30 p-2 rounded-lg border border-border/40">
                        <IoSparklesOutline className="size-3.5 text-primary shrink-0 mt-0.5" />
                        <span>{c.summary}</span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-muted-foreground italic">
                        Voice call conducted with assistant.
                      </p>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
                      <span>Project: {c.propertyId?.siteName || "Your Property"}</span>
                      {c.duration > 0 && <span>Duration: {formatDuration(c.duration)}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 mt-auto border-t border-border/60">
            <Button asChild className="w-full h-9 rounded-xl text-xs font-semibold" variant="outline">
              <Link to="/dashboard/conversations">Inspect All Call Transcripts</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

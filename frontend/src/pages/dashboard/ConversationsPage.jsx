import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { IoSearch, IoChatbubblesOutline } from "react-icons/io5";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/DashboardLayout";
import Drawer from "@/components/reusables/Drawer";
import { ConversationDetails } from "@/components/reusables/ConversationView";
import { CallStatusPill, EmptyState, ErrorState, Pagination, TemperaturePill, apiError, formatDateTime, formatDuration } from "@/components/reusables";
import { FilterSelect } from "@/components/form/Field";
import { useAuth } from "@/features/auth/authContext";
import { useDebounce } from "@/hooks/useDebounce";
import { conversationService } from "@/services/conversation.service";

export default function ConversationsPage() {
  const { isBuilder } = useAuth();
  const [f, setF] = useState({ search: "", status: "", direction: "", temperature: "", page: 1 });
  const search = useDebounce(f.search);
  const [openId, setOpenId] = useState(null);
  const [regen, setRegen] = useState(false);

  const list = useAsync(() => conversationService.getConversations({ page: f.page, limit: 15, search: search || undefined, status: f.status || undefined, direction: f.direction || undefined, temperature: f.temperature || undefined }).then((r) => r.data.data), [f.page, search, f.status, f.direction, f.temperature]);
  const one = useAsync(() => conversationService.getConversationById(openId).then((r) => r.data.data.conversation), [openId], { enabled: !!openId });
  const { data, error: listError, loading, reload: load } = list;
  const error = listError && !data ? "We couldn't load conversations." : null;
  const detail = one.data;

  const set = (patch) => setF((p) => ({ ...p, page: 1, ...patch }));
  const regenerate = async () => {
    setRegen(true);
    try {
      const r = await conversationService.regenerateSummary(openId);
      one.reload();
      r.data.data.ok ? toast.success("Summary regenerated") : toast.error("The AI summary is still unavailable");
      load();
    } catch (e) { toast.error(apiError(e)); } finally { setRegen(false); }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Voice Calls"
        description={
          isBuilder
            ? "Voice conversation transcripts, buyer inquiries, and AI summaries for your projects."
            : "Every conversation with Vistara AI, with transcripts, summaries and lead scores."
        }
      />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-[200px] flex-1"><IoSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={f.search} onChange={(e) => set({ search: e.target.value })} placeholder="Search by customer name or phone" aria-label="Search conversations" className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/40" /></div>
        <FilterSelect aria-label="Status" value={f.status} onChange={(e) => set({ status: e.target.value })} options={[{ value: "", label: "All statuses" }, { value: "COMPLETED", label: "Completed" }, { value: "DECLINED", label: "Declined" }, { value: "MISSED", label: "Missed" }, { value: "FAILED", label: "Failed" }, { value: "IN_PROGRESS", label: "In progress" }]} />
        <FilterSelect aria-label="Direction" value={f.direction} onChange={(e) => set({ direction: e.target.value })} options={[{ value: "", label: "Any direction" }, { value: "INBOUND", label: "Customer called AI" }, { value: "OUTBOUND", label: "AI called customer" }]} />
        <FilterSelect aria-label="Temperature" value={f.temperature} onChange={(e) => set({ temperature: e.target.value })} options={[{ value: "", label: "Any temperature" }, { value: "HOT", label: "Hot" }, { value: "WARM", label: "Warm" }, { value: "COLD", label: "Cold" }]} />
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : loading && !data ? <div className="h-64 animate-pulse rounded-xl bg-muted" /> : data.conversations.length === 0 ? (
        <EmptyState icon={IoChatbubblesOutline} title="No conversations found" description="AI calls appear here as soon as customers talk to the assistant." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground"><tr><th className="p-3 pl-4">Customer</th><th className="p-3">Property</th><th className="p-3">When</th><th className="p-3">Duration</th><th className="p-3">Status</th><th className="p-3 pr-4">Lead score</th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.conversations.map((c) => (
                <tr key={c._id} tabIndex={0} onClick={() => setOpenId(c._id)} onKeyDown={(e) => e.key === "Enter" && setOpenId(c._id)} className="cursor-pointer hover:bg-muted/40 focus-visible:bg-muted/40" data-testid="conversation-row">
                  <td className="p-3 pl-4"><p className="font-medium">{c.leadId?.name}</p><p className="text-xs text-muted-foreground">{c.leadId?.phone}</p></td>
                  <td className="p-3 text-muted-foreground">{c.propertyId?.siteName}</td>
                  <td className="p-3 text-muted-foreground">{formatDateTime(c.startedAt || c.requestedAt)}</td>
                  <td className="p-3 tabular-nums">{formatDuration(c.duration)}</td>
                  <td className="p-3"><CallStatusPill status={c.status} /></td>
                  <td className="p-3 pr-4"><TemperaturePill temperature={c.leadTemperature} score={c.leadScore} /></td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} label="conversations" onPage={(p) => setF((x) => ({ ...x, page: p }))} />}

      <Drawer
        open={!!openId}
        onClose={() => setOpenId(null)}
        title={detail?.leadId?.name || "Conversation"}
        subtitle={detail ? `${detail.isContactMasked ? "Contact Shielded" : detail.leadId?.phone || ""} · ${detail.propertyId?.siteName || "Project"}` : ""}
        width="max-w-2xl"
      >
        {detail ? (
          <ConversationDetails
            conversation={detail}
            onRegenerate={!isBuilder ? regenerate : undefined}
            regenerating={regen}
          />
        ) : one.error ? (
          <ErrorState message="Couldn't open this conversation." onRetry={one.reload} />
        ) : (
          <div className="h-40 animate-pulse rounded-lg bg-muted" />
        )}
      </Drawer>
    </div>
  );
}

import { useCallback, useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { IoSearch, IoPeopleOutline, IoShieldCheckmarkOutline, IoCallOutline, IoMailOutline, IoLogoWhatsapp } from "react-icons/io5";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/DashboardLayout";
import Drawer, { Section, KeyValue } from "@/components/reusables/Drawer";
import { ConversationDetails } from "@/components/reusables/ConversationView";
import { CallStatusPill, EmptyState, ErrorState, LeadStatusPill, Pagination, TemperaturePill, LEAD_STATUS_OPTIONS, apiError, formatDateTime } from "@/components/reusables";
import { FilterSelect, SelectField } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/features/auth/authContext";
import { useDebounce } from "@/hooks/useDebounce";
import { leadService } from "@/services/lead.service";
import { propertyService } from "@/services/property.service";
import { userService } from "@/services/user.service";
import { isDialable, mailUrl, telUrl, whatsappUrl } from "@/utils/contact";

const GENDER = { Male: "Male", Female: "Female", Other: "Other", "Not Specified": "—" };
const LANG = { mr: "मराठी", hi: "हिंदी", en: "English" };

function LeadDrawer({ leadId, onClose, onChanged, employees }) {
  const one = useAsync(() => leadService.getLeadById(leadId).then((r) => r.data.data.lead), [leadId], { enabled: !!leadId });
  const lead = one.data;
  return (
    <Drawer
      open={!!leadId}
      onClose={onClose}
      title={lead?.name || "Lead"}
      subtitle={lead ? `${lead.phone}${lead.isContactMasked ? " · Shielded by Vistara" : lead.email ? ` · ${lead.email}` : ""}` : ""}
      width="max-w-2xl"
    >
      {lead && lead._id === leadId ? <LeadBody key={leadId} lead={lead} reload={one.reload} onChanged={onChanged} employees={employees} /> : one.error ? <ErrorState message="Couldn't open this lead." onRetry={one.reload} /> : <div className="h-40 animate-pulse rounded-lg bg-muted" />}
    </Drawer>
  );
}

const ACTION = "inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition focus-visible:ring-3 focus-visible:ring-ring/40";

function ContactActions({ lead, staffName }) {
  const dialable = isDialable(lead.phone);
  const property = lead.propertyId?.siteName;
  const greeting = `Hello ${lead.name?.split(" ")[0] || ""}, this is ${staffName || "the team"} from Vistara AI${property ? ` regarding ${property}` : ""}. Is this a good time to talk?`;
  const off = "pointer-events-none border-border bg-muted text-muted-foreground opacity-60";
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Contact customer" data-testid="contact-actions">
      <a
        href={dialable ? whatsappUrl(lead.phone, greeting) : undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={!dialable}
        data-testid="contact-whatsapp"
        className={`${ACTION} ${dialable ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:text-emerald-400" : off}`}
      >
        <IoLogoWhatsapp className="size-5 shrink-0" /> <span className="hidden min-[420px]:inline">WhatsApp</span><span className="min-[420px]:hidden">Chat</span>
      </a>
      <a
        href={dialable ? telUrl(lead.phone) : undefined}
        aria-disabled={!dialable}
        data-testid="contact-call"
        className={`${ACTION} ${dialable ? "border-primary/25 bg-primary/5 text-foreground hover:bg-primary hover:text-primary-foreground" : off}`}
      >
        <IoCallOutline className="size-5 shrink-0" /> <span className="truncate">Call</span>
      </a>
      <a
        href={lead.email ? mailUrl(lead.email, { subject: `Your enquiry about ${property || "our property"} — Vistara AI`, body: `Hello ${lead.name?.split(" ")[0] || ""},

` }) : undefined}
        aria-disabled={!lead.email}
        title={lead.email ? undefined : "No email on this lead"}
        data-testid="contact-email"
        className={`${ACTION} ${lead.email ? "border-border bg-card hover:bg-muted" : off}`}
      >
        <IoMailOutline className="size-5 shrink-0" /> <span className="truncate">Email</span>
      </a>
    </div>
  );
}

function LeadBody({ lead, reload, onChanged, employees }) {
  const { user, isAdmin, isBuilder } = useAuth();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [openConv, setOpenConv] = useState(0);

  const save = async (patch, okMsg) => {
    setBusy(true);
    try {
      await leadService.updateLead(lead._id, patch);
      reload();
      toast.success(okMsg);
      onChanged();
      return true;
    } catch (e) { toast.error(apiError(e)); return false; } finally { setBusy(false); }
  };

  const assignee = lead?.assignedEmployee?._id || "";
  const mine = assignee === user.id;
  const conv = lead?.conversations?.[openConv];

  return (
        <div className="space-y-7">
          <div className="flex flex-wrap items-center gap-2"><LeadStatusPill status={lead.status} /><TemperaturePill temperature={lead.leadTemperature} score={lead.leadScore} /><CallStatusPill status={lead.aiCallStatus} /></div>

          {!isBuilder && <ContactActions lead={lead} staffName={user.name} />}

          {isBuilder ? (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <IoShieldCheckmarkOutline className="size-4 text-primary shrink-0" />
                <div>
                  <p className="font-semibold text-foreground">Contact Protected · Managed by Vistara Concierge</p>
                  <p className="text-[11px] text-muted-foreground">Direct customer outreach is handled through official Vistara representatives.</p>
                </div>
              </div>
              <Button
                size="xs"
                onClick={() => toast.success("Site visit request submitted to Vistara Concierge desk!")}
                className="h-8 font-semibold text-xs"
              >
                Request Site Visit
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField label="Status" value={lead.status} disabled={busy} onChange={(e) => save({ status: e.target.value }, "Status updated")} options={LEAD_STATUS_OPTIONS} />
              {isAdmin ? (
                <SelectField label="Assigned to" value={assignee} disabled={busy} onChange={(e) => save({ assignedEmployee: e.target.value || null }, "Assignment updated")} placeholder="Unassigned" options={employees.map((e) => ({ value: e._id, label: e.name }))} />
              ) : (
                <div className="space-y-1.5"><p className="text-sm font-medium">Assigned to</p>
                  <div className="flex h-10 items-center justify-between gap-2 rounded-md border border-input px-3 text-sm"><span>{lead.assignedEmployee?.name || "Unassigned"}</span>
                    {!assignee && <Button size="xs" disabled={busy} onClick={() => save({ assignedEmployee: user.id }, "Lead assigned to you")}>Assign to me</Button>}
                    {mine && <Button size="xs" variant="outline" disabled={busy} onClick={() => save({ assignedEmployee: null }, "Lead released")}>Release</Button>}</div></div>
              )}
            </div>
          )}

          <Section title="Customer & requirement">
            <KeyValue items={[["Property", lead.propertyId?.siteName], ["Interested in", lead.configuration], ["Budget", lead.budget], ["Purpose", lead.purpose !== "Not Disclosed" ? lead.purpose : ""], ["Gender", GENDER[lead.gender]], ["Language", LANG[lead.language]], ["Best time to call", lead.preferredContactTime], ["Source", lead.source?.replaceAll("_", " ").toLowerCase()], ["Received", formatDateTime(lead.createdAt)]]} />
            {lead.message && <p className="rounded-lg bg-muted px-3 py-2.5 text-sm">“{lead.message}”</p>}
          </Section>

          <Section title={`AI conversations (${lead.conversations.length})`}>
            {lead.conversations.length === 0 ? <p className="text-sm text-muted-foreground">The customer hasn't spoken to the assistant yet.</p> : (
              <>
                {lead.conversations.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">{lead.conversations.map((c, i) => (
                    <button key={c._id} onClick={() => setOpenConv(i)} className={`rounded-full border px-3 py-1 text-xs ${i === openConv ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>{formatDateTime(c.startedAt || c.requestedAt)}</button>))}</div>)}
                {conv && <div className="rounded-xl border border-border p-4"><ConversationDetails conversation={{ ...conv, leadId: lead, propertyId: lead.propertyId }} /></div>}
              </>
            )}
          </Section>

          <Section title="Notes">
            <form onSubmit={async (e) => { e.preventDefault(); if (note.trim() && (await save({ note: note.trim() }, "Note added"))) setNote(""); }} className="space-y-2">
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Add a note about this lead…" aria-label="New note" />
              <Button type="submit" size="sm" disabled={busy || !note.trim()}>Add note</Button>
            </form>
            <ul className="space-y-2">
              {[...lead.notes].reverse().map((n, i) => (
                <li key={i} className="rounded-lg border border-border px-3 py-2.5 text-sm"><p className="whitespace-pre-line">{n.note}</p><p className="mt-1 text-xs text-muted-foreground">{n.addedBy?.name || "System"} · {formatDateTime(n.addedAt)}</p></li>))}
            </ul>
          </Section>
        </div>
  );
}

export default function LeadsManager() {
  const { isAdmin, isBuilder } = useAuth();
  const [f, setF] = useState({ search: "", status: "", temperature: "", propertyId: "", employeeId: "", aiCallStatus: "", sort: "newest", page: 1 });
  const search = useDebounce(f.search);
  const [openId, setOpenId] = useState(null);
  const props = useAsync(() => propertyService.getProperties({ limit: 100 }).then((r) => r.data.data.properties), []);
  const emps = useAsync(() => userService.getAssignable().then((r) => r.data.data.employees), [], { enabled: isAdmin });
  const properties = props.data || [];
  const employees = emps.data || [];

  const list = useAsync(() => {
    const p = { page: f.page, limit: 15, sort: f.sort };
    if (search) p.search = search;
    for (const k of ["status", "temperature", "propertyId", "employeeId", "aiCallStatus"]) if (f[k]) p[k] = f[k];
    return leadService.getLeads(p).then((r) => r.data.data);
  }, [f, search]);
  const { data, loading, reload: load } = list;
  const error = list.error && !data ? "We couldn't load leads." : null;

  const set = (patch) => setF((p) => ({ ...p, page: 1, ...patch }));
  const close = useCallback(() => setOpenId(null), []);
  const filtered = f.status || f.temperature || f.propertyId || f.employeeId || f.aiCallStatus || search;

  const pageDesc = isBuilder
    ? "Interested buyers and inquiries for your development inventory (Contact shielded by Vistara Concierge)."
    : isAdmin
    ? "All customer enquiries and AI-qualified leads."
    : "Leads assigned to you, plus new unassigned leads you can pick up.";

  return (
    <div className="space-y-5">
      <PageHeader
        title={isBuilder ? "Buyer Inquiries" : "Leads"}
        description={pageDesc}
        actions={
          isBuilder && (
            <div className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20">
              <IoShieldCheckmarkOutline className="size-3.5" />
              <span>Concierge Protected</span>
            </div>
          )
        }
      />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-[200px] flex-1"><IoSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={f.search} onChange={(e) => set({ search: e.target.value })} placeholder="Search name, phone or email" aria-label="Search leads" className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/40" /></div>
        <FilterSelect aria-label="Status" value={f.status} onChange={(e) => set({ status: e.target.value })} options={[{ value: "", label: "All statuses" }, ...LEAD_STATUS_OPTIONS]} />
        <FilterSelect aria-label="Temperature" value={f.temperature} onChange={(e) => set({ temperature: e.target.value })} options={[{ value: "", label: "Any temperature" }, { value: "HOT", label: "Hot" }, { value: "WARM", label: "Warm" }, { value: "COLD", label: "Cold" }]} />
        <FilterSelect aria-label="Property" value={f.propertyId} onChange={(e) => set({ propertyId: e.target.value })} options={[{ value: "", label: "All properties" }, ...properties.map((p) => ({ value: p._id, label: p.siteName }))]} />
        <FilterSelect aria-label="AI call" value={f.aiCallStatus} onChange={(e) => set({ aiCallStatus: e.target.value })} options={[{ value: "", label: "Any AI call status" }, { value: "COMPLETED", label: "Completed" }, { value: "DECLINED", label: "Declined" }, { value: "MISSED", label: "Missed" }, { value: "NOT_STARTED", label: "No AI call" }, { value: "FAILED", label: "Failed" }]} />
        {isAdmin && <FilterSelect aria-label="Employee" value={f.employeeId} onChange={(e) => set({ employeeId: e.target.value })} options={[{ value: "", label: "All employees" }, { value: "unassigned", label: "Unassigned" }, ...employees.map((e) => ({ value: e._id, label: e.name }))]} />}
        <FilterSelect aria-label="Sort" value={f.sort} onChange={(e) => set({ sort: e.target.value })} options={[{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }, { value: "score", label: "Highest score" }]} />
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : loading && !data ? <div className="h-64 animate-pulse rounded-xl bg-muted" /> : data.leads.length === 0 ? (
        <EmptyState icon={IoPeopleOutline} title={filtered ? "No leads match these filters" : "No leads yet"} description={filtered ? "Try clearing some filters." : "Leads appear here when customers send an enquiry or talk to the assistant."} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground"><tr><th className="p-3 pl-4">Customer</th><th className="p-3">Property</th><th className="p-3">Interest</th><th className="p-3">Status</th><th className="p-3">AI call</th><th className="p-3">Score</th><th className="p-3 pr-4">Owner</th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.leads.map((l) => (
                <tr key={l._id} tabIndex={0} onClick={() => setOpenId(l._id)} onKeyDown={(e) => e.key === "Enter" && setOpenId(l._id)} className="cursor-pointer hover:bg-muted/40 focus-visible:bg-muted/40" data-testid="lead-row">
                  <td className="p-3 pl-4"><p className="font-medium">{l.name}</p><p className="text-xs text-muted-foreground">{l.phone} · {formatDateTime(l.createdAt)}</p></td>
                  <td className="p-3 text-muted-foreground">{l.propertyId?.siteName}</td>
                  <td className="p-3 text-muted-foreground">{l.configuration || "—"}</td>
                  <td className="p-3"><LeadStatusPill status={l.status} /></td>
                  <td className="p-3"><CallStatusPill status={l.aiCallStatus} /></td>
                  <td className="p-3"><TemperaturePill temperature={l.leadTemperature} score={l.leadScore} /></td>
                  <td className="p-3 pr-4 text-muted-foreground">{l.assignedEmployee?.name || <span className="text-xs">Unassigned</span>}</td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} label="leads" onPage={(p) => setF((x) => ({ ...x, page: p }))} />}
      <LeadDrawer leadId={openId} onClose={close} onChanged={load} employees={employees} />
    </div>
  );
}

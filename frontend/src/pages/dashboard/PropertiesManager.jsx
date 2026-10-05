import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IoAdd, IoSearch, IoBusinessOutline, IoTrashOutline } from "react-icons/io5";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/DashboardLayout";
import Drawer, { Section } from "@/components/reusables/Drawer";
import { EmptyState, ErrorState, Pagination, Pill, apiError, formatInr } from "@/components/reusables";
import { FilterSelect, SelectField, TextAreaField, TextField } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/authContext";
import { useDebounce } from "@/hooks/useDebounce";
import { propertyService } from "@/services/property.service";

const num = z.coerce.number({ invalid_type_error: "Enter a number" }).int("Whole numbers only").min(0, "Can't be negative");
const propertySchema = z.object({
  siteName: z.string().trim().min(2, "Enter the project name"), tagline: z.string().max(160).optional(), description: z.string().max(4000).optional(),
  address: z.string().trim().min(2, "Enter the address"), city: z.string().trim().min(2, "Enter the city"), district: z.string().optional(), state: z.string().optional(),
  pincode: z.string().regex(/^(\d{6})?$/, "Pincode must be 6 digits").optional(),
  totalUnits: num, availableUnits: num, possessionDate: z.string().max(60).optional(),
  amenities: z.string().optional(), images: z.string().optional(), brochure: z.string().url("Enter a valid URL").or(z.literal("")).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SOLD_OUT"]),
}).refine((v) => v.availableUnits <= v.totalUnits, { path: ["availableUnits"], message: "Can't exceed total units" });

const cfgSchema = z.object({
  type: z.string().trim().min(1, "e.g. 2 BHK"), area: z.string().trim().min(1, "e.g. 950 sq.ft"), carpetArea: z.string().optional(),
  price: z.coerce.number({ invalid_type_error: "Enter a price" }).min(1, "Enter a price"), totalUnits: num, availableUnits: num, facing: z.string().optional(), description: z.string().max(500).optional(),
}).refine((v) => v.availableUnits <= v.totalUnits, { path: ["availableUnits"], message: "Can't exceed total units" });

const lines = (s) => (s || "").split("\n").map((x) => x.trim()).filter(Boolean);
const tags = (s) => (s || "").split(",").map((x) => x.trim()).filter(Boolean);

function ConfigurationManager({ propertyId, initial, onChange }) {
  const { isAdmin } = useAuth();
  const [list, setList] = useState(initial || []);
  const [editing, setEditing] = useState(null); // null | {} | config
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(cfgSchema) });
  useEffect(() => { reset(editing && editing._id ? { ...editing, price: editing.price } : { type: "", area: "", carpetArea: "", price: "", totalUnits: 1, availableUnits: 1, facing: "", description: "" }); }, [editing, reset]);

  const refresh = async () => { const r = await propertyService.getConfigurations(propertyId); setList(r.data.data.configurations); onChange?.(); };
  const submit = async (v) => {
    try {
      const body = { ...v, carpetArea: v.carpetArea || "", facing: v.facing || "", description: v.description || "" };
      if (editing._id) await propertyService.updateConfiguration(propertyId, editing._id, body); else await propertyService.createConfiguration(propertyId, body);
      toast.success(editing._id ? "Configuration updated" : "Configuration added"); setEditing(null); await refresh();
    } catch (e) { toast.error(apiError(e)); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.type}?`)) return;
    try { await propertyService.deleteConfiguration(propertyId, c._id); toast.success("Configuration deleted"); await refresh(); } catch (e) { toast.error(apiError(e)); }
  };

  return (
    <Section title="Configurations & pricing">
      {list.length === 0 && <p className="text-sm text-muted-foreground">No configurations yet. The AI assistant can only quote prices that are listed here.</p>}
      <ul className="space-y-2">
        {list.map((c) => (
          <li key={c._id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-sm">
            <div><p className="font-medium">{c.type} · {c.area}</p><p className="text-xs text-muted-foreground">{c.priceDisplay || formatInr(c.price)} · {c.availableUnits}/{c.totalUnits} available</p></div>
            <div className="flex gap-1.5"><Button size="xs" variant="outline" onClick={() => setEditing(c)}>Edit</Button>{isAdmin && <Button size="icon-xs" variant="destructive" aria-label={`Delete ${c.type}`} onClick={() => remove(c)}><IoTrashOutline /></Button>}</div>
          </li>))}
      </ul>
      {editing ? (
        <form onSubmit={handleSubmit(submit)} className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-3" noValidate>
          <div className="grid grid-cols-2 gap-3"><TextField label="Type" required placeholder="2 BHK" error={errors.type?.message} {...register("type")} /><TextField label="Area" required placeholder="950 sq.ft" error={errors.area?.message} {...register("area")} /></div>
          <div className="grid grid-cols-2 gap-3"><TextField label="Price (₹)" required type="number" inputMode="numeric" placeholder="4200000" error={errors.price?.message} {...register("price")} /><TextField label="Carpet area" placeholder="720 sq.ft" {...register("carpetArea")} /></div>
          <div className="grid grid-cols-3 gap-3"><TextField label="Total units" type="number" error={errors.totalUnits?.message} {...register("totalUnits")} /><TextField label="Available" type="number" error={errors.availableUnits?.message} {...register("availableUnits")} /><TextField label="Facing" placeholder="East" {...register("facing")} /></div>
          <TextField label="Notes" {...register("description")} />
          <div className="flex gap-2"><Button type="submit" size="sm" disabled={isSubmitting}>{editing._id ? "Save configuration" : "Add configuration"}</Button><Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button></div>
        </form>
      ) : <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setEditing({})} data-testid="add-config"><IoAdd /> Add configuration</Button>}
    </Section>
  );
}

function PropertyDrawer({ property, onClose, onSaved }) {
  const isEdit = Boolean(property?._id);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      siteName: property?.siteName || "", tagline: property?.tagline || "", description: property?.description || "", address: property?.address || "", city: property?.city || "", district: property?.district || "",
      state: property?.state || "Maharashtra", pincode: property?.pincode || "", totalUnits: property?.totalUnits ?? 0, availableUnits: property?.availableUnits ?? 0, possessionDate: property?.possessionDate || "",
      amenities: (property?.amenities || []).join(", "), images: (property?.images || []).join("\n"), brochure: property?.brochure || "", status: property?.status || "ACTIVE",
    },
  });
  const submit = async (v) => {
    const body = { ...v, amenities: tags(v.amenities), images: lines(v.images), brochure: v.brochure || "" };
    try {
      const r = isEdit ? await propertyService.updateProperty(property._id, body) : await propertyService.createProperty(body);
      toast.success(isEdit ? "Property updated" : "Property created — now add its configurations");
      onSaved(r.data.data.property, !isEdit);
    } catch (e) { toast.error(apiError(e)); }
  };
  return (
    <Drawer open onClose={onClose} title={isEdit ? property.siteName : "New property"} subtitle={isEdit ? "Edit details, availability and pricing" : "Basic details first, then add configurations"} width="max-w-2xl">
      <form id="property-form" onSubmit={handleSubmit(submit)} className="space-y-7" noValidate>
        <Section title="Basics" className="space-y-3">
          <TextField label="Project name" required error={errors.siteName?.message} {...register("siteName")} />
          <TextField label="Tagline" error={errors.tagline?.message} {...register("tagline")} />
          <TextAreaField label="Description" rows={4} hint="The AI assistant uses this text as verified information." {...register("description")} />
          <SelectField label="Status" options={[{ value: "ACTIVE", label: "Active (visible to customers)" }, { value: "SOLD_OUT", label: "Sold out" }, { value: "INACTIVE", label: "Inactive (hidden)" }]} {...register("status")} />
        </Section>
        <Section title="Location" className="space-y-3">
          <TextField label="Address" required error={errors.address?.message} {...register("address")} />
          <div className="grid grid-cols-2 gap-3"><TextField label="City" required error={errors.city?.message} {...register("city")} /><TextField label="District" {...register("district")} /></div>
          <div className="grid grid-cols-2 gap-3"><TextField label="State" {...register("state")} /><TextField label="Pincode" inputMode="numeric" error={errors.pincode?.message} {...register("pincode")} /></div>
        </Section>
        <Section title="Units & possession" className="space-y-3">
          <div className="grid grid-cols-3 gap-3"><TextField label="Total units" type="number" error={errors.totalUnits?.message} {...register("totalUnits")} /><TextField label="Available units" type="number" error={errors.availableUnits?.message} {...register("availableUnits")} /><TextField label="Possession" placeholder="Dec 2027" {...register("possessionDate")} /></div>
        </Section>
        <Section title="Amenities & media" className="space-y-3">
          <TextAreaField label="Amenities" rows={2} hint="Comma separated, e.g. Covered parking, Lift, Garden" {...register("amenities")} />
          <TextAreaField label="Image URLs" rows={3} hint="One https:// link per line. The first is the cover image." {...register("images")} />
          <TextField label="Brochure URL" error={errors.brochure?.message} {...register("brochure")} />
        </Section>
      </form>
      {isEdit ? <div className="mt-7 border-t border-border pt-6"><ConfigurationManager propertyId={property._id} initial={property.configurations} onChange={() => onSaved(null, false, true)} /></div>
        : <p className="mt-6 rounded-lg bg-muted px-3 py-2.5 text-xs text-muted-foreground">After saving you can add configurations (1 BHK, 2 BHK…) with prices.</p>}
      <div className="sticky bottom-0 -mx-5 mt-6 flex justify-end gap-2 border-t border-border bg-background px-5 py-3">
        <Button type="button" variant="outline" onClick={onClose}>Close</Button>
        <Button type="submit" form="property-form" disabled={isSubmitting} data-testid="save-property">{isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Create property"}</Button>
      </div>
    </Drawer>
  );
}

const STATUS_TONE = { ACTIVE: ["green", "Active"], INACTIVE: ["neutral", "Inactive"], SOLD_OUT: ["red", "Sold out"] };

export default function PropertiesManager() {
  const [f, setF] = useState({ search: "", status: "", page: 1 });
  const search = useDebounce(f.search);
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [drawer, setDrawer] = useState(null); // null | {} | property

  const load = useCallback(() => {
    propertyService.getProperties({ page: f.page, limit: 10, search: search || undefined, status: f.status || undefined })
      .then((r) => setState({ loading: false, error: null, data: r.data.data })).catch(() => setState({ loading: false, error: "We couldn't load properties.", data: null }));
  }, [f.page, f.status, search]);
  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (p, status) => {
    try { await propertyService.updateProperty(p._id, { status }); toast.success(status === "ACTIVE" ? `${p.siteName} is now live` : `${p.siteName} deactivated`); load(); } catch (e) { toast.error(apiError(e)); }
  };
  const { loading, error, data } = state;

  return (
    <div className="space-y-5">
      <PageHeader title="Properties" description="Everything the AI assistant says about a project comes from here." actions={<Button className="gap-2" onClick={() => setDrawer({})} data-testid="new-property"><IoAdd /> New property</Button>} />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-[200px] flex-1"><IoSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={f.search} onChange={(e) => setF({ ...f, search: e.target.value, page: 1 })} placeholder="Search properties" aria-label="Search properties" className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/40" /></div>
        <FilterSelect aria-label="Status" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })} options={[{ value: "", label: "All statuses" }, { value: "ACTIVE", label: "Active" }, { value: "SOLD_OUT", label: "Sold out" }, { value: "INACTIVE", label: "Inactive" }]} />
      </div>
      {error ? <ErrorState message={error} onRetry={load} /> : loading && !data ? <div className="h-56 animate-pulse rounded-xl bg-muted" /> : data.properties.length === 0 ? (
        <EmptyState icon={IoBusinessOutline} title="No properties yet" description="Create your first project to start receiving enquiries." action={<Button onClick={() => setDrawer({})}>New property</Button>} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground"><tr><th className="p-3 pl-4">Project</th><th className="p-3">Starting price</th><th className="p-3">Configurations</th><th className="p-3">Available</th><th className="p-3">Status</th><th className="p-3 pr-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.properties.map((p) => {
                const [tone, label] = STATUS_TONE[p.status];
                return (
                  <tr key={p._id} data-testid="property-row">
                    <td className="p-3 pl-4"><p className="font-medium">{p.siteName}</p><p className="text-xs text-muted-foreground">{p.city}</p></td>
                    <td className="p-3">{formatInr(p.startingPrice)}</td>
                    <td className="p-3 text-muted-foreground">{p.configurations.map((c) => c.type).join(", ") || "—"}</td>
                    <td className="p-3 tabular-nums">{p.availableUnits}/{p.totalUnits}</td>
                    <td className="p-3"><Pill tone={tone}>{label}</Pill></td>
                    <td className="p-3 pr-4"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setDrawer(p)}>Edit</Button>
                      {p.status === "ACTIVE" ? <Button size="sm" variant="ghost" onClick={() => setStatus(p, "INACTIVE")}>Deactivate</Button> : <Button size="sm" variant="ghost" onClick={() => setStatus(p, "ACTIVE")}>Activate</Button>}</div></td>
                  </tr>);
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} label="properties" onPage={(p) => setF({ ...f, page: p })} />}
      {drawer && <PropertyDrawer key={drawer._id || "new"} property={drawer} onClose={() => setDrawer(null)}
        onSaved={(saved, created, configOnly) => { load(); if (created && saved) setDrawer(saved); else if (!configOnly) setDrawer(null); }} />}
    </div>
  );
}

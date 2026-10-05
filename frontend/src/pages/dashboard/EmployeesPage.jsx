import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { IoSearch, IoPersonAddOutline, IoPeopleOutline } from "react-icons/io5";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/DashboardLayout";
import { EmptyState, ErrorState, Pagination, Pill, apiError, formatDate } from "@/components/reusables";
import { FilterSelect, TextField } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/useDebounce";
import { userService } from "@/services/user.service";

const pw = z.string().min(8, "At least 8 characters").refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Use letters and numbers");
const createSchema = z.object({ name: z.string().trim().min(2, "Enter a name"), email: z.string().trim().email("Enter a valid email"), phone: z.string().max(20).optional(), password: pw });
const editSchema = z.object({ name: z.string().trim().min(2, "Enter a name"), phone: z.string().max(20).optional(), password: pw.or(z.literal("")).optional() });

function EmployeeDialog({ employee, onClose, onSaved }) {
  const isEdit = Boolean(employee?._id);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: { name: employee?.name || "", email: employee?.email || "", phone: employee?.phone || "", password: "" },
  });
  const submit = async (v) => {
    try {
      if (isEdit) { await userService.updateEmployee(employee._id, { name: v.name, phone: v.phone || "", ...(v.password ? { password: v.password } : {}) }); toast.success("Employee updated"); }
      else { await userService.createEmployee({ ...v, phone: v.phone || "" }); toast.success("Employee created"); }
      onSaved();
    } catch (e) { toast.error(apiError(e)); }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          <DialogHeader><DialogTitle>{isEdit ? "Edit employee" : "Add employee"}</DialogTitle><DialogDescription>{isEdit ? "Leave the password empty to keep it unchanged." : "They can sign in immediately with this password."}</DialogDescription></DialogHeader>
          <TextField label="Full name" required error={errors.name?.message} {...register("name")} />
          {!isEdit && <TextField label="Email" required type="email" error={errors.email?.message} {...register("email")} />}
          <TextField label="Phone" type="tel" error={errors.phone?.message} {...register("phone")} />
          <TextField label={isEdit ? "Reset password" : "Password"} required={!isEdit} type="password" autoComplete="new-password" hint="Minimum 8 characters, letters and numbers" error={errors.password?.message} {...register("password")} />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Create employee"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function EmployeesPage() {
  const [f, setF] = useState({ search: "", isActive: "", page: 1 });
  const search = useDebounce(f.search);
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [dialog, setDialog] = useState(null); // null | {} | employee
  const [toggling, setToggling] = useState(null);

  const load = useCallback(() => {
    userService.getEmployees({ page: f.page, limit: 12, search: search || undefined, isActive: f.isActive || undefined })
      .then((r) => setState({ loading: false, error: null, data: r.data.data })).catch(() => setState({ loading: false, error: "We couldn't load employees.", data: null }));
  }, [f.page, f.isActive, search]);
  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (e) => {
    const action = e.isActive ? "deactivate" : "activate";
    if (e.isActive && !window.confirm(`Deactivate ${e.name}? They will be signed out and won't be able to log in.`)) return;
    setToggling(e._id);
    try { await userService.toggleEmployeeStatus(e._id); toast.success(`${e.name} ${action}d`); load(); } catch (err) { toast.error(apiError(err)); } finally { setToggling(null); }
  };
  const { loading, error, data } = state;

  return (
    <div className="space-y-5">
      <PageHeader title="Employees" description="Manage who can sign in and work on leads." actions={<Button className="gap-2" onClick={() => setDialog({})} data-testid="add-employee"><IoPersonAddOutline /> Add employee</Button>} />
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-[200px] flex-1"><IoSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={f.search} onChange={(e) => setF({ ...f, search: e.target.value, page: 1 })} placeholder="Search name, email or phone" aria-label="Search employees" className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/40" /></div>
        <FilterSelect aria-label="Status" value={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.value, page: 1 })} options={[{ value: "", label: "All" }, { value: "true", label: "Active" }, { value: "false", label: "Deactivated" }]} />
      </div>
      {error ? <ErrorState message={error} onRetry={load} /> : loading ? <div className="h-48 animate-pulse rounded-xl bg-muted" /> : data.employees.length === 0 ? (
        <EmptyState icon={IoPeopleOutline} title="No employees found" description="Add your first employee so leads can be assigned." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground"><tr><th className="p-3 pl-4">Employee</th><th className="p-3">Phone</th><th className="p-3">Leads</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3 pr-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.employees.map((e) => (
                <tr key={e._id} data-testid="employee-row">
                  <td className="p-3 pl-4"><p className="font-medium">{e.name}</p><p className="text-xs text-muted-foreground">{e.email}</p></td>
                  <td className="p-3 text-muted-foreground">{e.phone || "—"}</td>
                  <td className="p-3 tabular-nums">{e.assignedLeadsCount}</td>
                  <td className="p-3 text-muted-foreground">{formatDate(e.createdAt)}</td>
                  <td className="p-3"><Pill tone={e.isActive ? "green" : "neutral"}>{e.isActive ? "Active" : "Deactivated"}</Pill></td>
                  <td className="p-3 pr-4"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setDialog(e)}>Edit</Button><Button size="sm" variant={e.isActive ? "destructive" : "outline"} disabled={toggling === e._id} onClick={() => toggle(e)}>{e.isActive ? "Deactivate" : "Activate"}</Button></div></td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} label="employees" onPage={(p) => setF({ ...f, page: p })} />}
      {dialog && <EmployeeDialog employee={dialog} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); load(); }} />}
    </div>
  );
}

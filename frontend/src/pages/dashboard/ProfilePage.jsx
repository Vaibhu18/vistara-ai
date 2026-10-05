import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/DashboardLayout";
import { TextField } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { Pill, apiError } from "@/components/reusables";
import { useAuth } from "@/features/auth/authContext";
import { authService } from "@/features/auth/auth.service";

const profileSchema = z.object({ name: z.string().trim().min(2, "Enter your name").max(60), phone: z.string().max(20).optional() });
const pwSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(8, "At least 8 characters").refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Use letters and numbers"),
  confirm: z.string(),
}).refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords don't match" });

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const p = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, phone: user.phone || "" } });
  const w = useForm({ resolver: zodResolver(pwSchema), defaultValues: { currentPassword: "", newPassword: "", confirm: "" } });

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader title="My profile" description="Your account details and password." />
      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between"><h3 className="font-semibold">Account</h3><Pill tone="blue">{user.role === "ADMIN" ? "Administrator" : "Employee"}</Pill></div>
        <form onSubmit={p.handleSubmit(async (v) => { try { const r = await authService.updateProfile({ name: v.name, phone: v.phone || "" }); setUser(r.data.data.user); toast.success("Profile updated"); } catch (e) { toast.error(apiError(e)); } })} className="space-y-4" noValidate>
          <TextField label="Email" value={user.email} disabled readOnly />
          <div className="grid gap-4 sm:grid-cols-2"><TextField label="Full name" error={p.formState.errors.name?.message} {...p.register("name")} /><TextField label="Phone" type="tel" error={p.formState.errors.phone?.message} {...p.register("phone")} /></div>
          <Button type="submit" disabled={p.formState.isSubmitting}>Save changes</Button>
        </form>
      </section>
      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h3 className="font-semibold">Change password</h3>
        <form onSubmit={w.handleSubmit(async (v) => { try { await authService.changePassword({ currentPassword: v.currentPassword, newPassword: v.newPassword }); toast.success("Password changed"); w.reset(); } catch (e) { toast.error(apiError(e)); } })} className="space-y-4" noValidate>
          <TextField label="Current password" type="password" autoComplete="current-password" error={w.formState.errors.currentPassword?.message} {...w.register("currentPassword")} />
          <div className="grid gap-4 sm:grid-cols-2"><TextField label="New password" type="password" autoComplete="new-password" error={w.formState.errors.newPassword?.message} {...w.register("newPassword")} /><TextField label="Confirm new password" type="password" autoComplete="new-password" error={w.formState.errors.confirm?.message} {...w.register("confirm")} /></div>
          <Button type="submit" disabled={w.formState.isSubmitting}>Update password</Button>
        </form>
      </section>
    </div>
  );
}

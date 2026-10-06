import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigate, useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import logoImg from "@/assets/logo-mark.png";

import {
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineArrowRight,
  HiOutlineShieldCheck,
  HiOutlineCircleStack,
  HiOutlineCpuChip,
} from "react-icons/hi2";
import { CgSpinner } from "react-icons/cg";
import { IoShieldCheckmarkOutline, IoArrowBack } from "react-icons/io5";

import { useAuth } from "@/features/auth/authContext";
import { apiError } from "@/components/reusables";
import { Input } from "@/components/ui/input";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  const websiteName = "Vistara AI";
  const tagline = "Where Real Estate Meets AI";

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@vistara.ai", password: "Admin@123" },
  });

  const dest = location.state?.from?.pathname || "/dashboard";

  if (!isLoading && isAuthenticated) return <Navigate to={dest} replace />;

  const emailField = register("email");
  const passwordField = register("password");

  const handleEmailChange = (event) => {
    if (errors.email) clearErrors("email");
    setFormError("");
    emailField.onChange(event);
  };

  const handlePasswordChange = (event) => {
    if (errors.password) clearErrors("password");
    setFormError("");
    passwordField.onChange(event);
  };

  const onSubmit = async (values) => {
    setFormError("");
    try {
      const user = await login(values);
      toast.success("Welcome back", {
        description: `Signed in as ${user.name}`,
      });
      navigate(dest, { replace: true });
    } catch (err) {
      const msg = apiError(err, "We couldn't sign you in. Please check your credentials.");
      setFormError(msg);
      toast.error("Sign-in failed", { description: msg });
    }
  };

  const fillDemo = (role) => {
    if (role === "admin") {
      setValue("email", "admin@vistara.ai");
      setValue("password", "Admin@123");
    } else {
      setValue("email", "employee@vistara.ai");
      setValue("password", "Employee@123");
    }
    clearErrors();
    setFormError("");
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-background text-foreground font-sans antialiased flex flex-col justify-between">
      {/* Background Subtle Real Estate Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-accent/5 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-accent/5 blur-3xl" />
      </div>

      {/* Main Layout (Left: Form, Right: Architectural Brand Showcase) */}
      <div className="relative z-10 min-h-screen flex flex-col lg:flex-row w-full">
        {/* ── LEFT SECTION: LOGIN FORM (45%) ── */}
        <section className="relative w-full lg:w-[45%] xl:w-[40%] min-h-screen flex flex-col justify-between items-center px-6 py-8 sm:px-10 border-r border-border">
          <div className="w-full max-w-sm my-auto">
            {/* Mobile Brand Header */}
            <div className="lg:hidden flex flex-col items-center mb-6 text-center">
              <div className="size-14 rounded-2xl bg-card border border-border shadow-xs flex items-center justify-center p-2 mb-2">
                <img
                  src={logoImg}
                  alt={`${websiteName} Logo`}
                  className="size-full object-contain rounded-xl"
                />
              </div>
              <h1 className="text-xl font-bold text-foreground">
                {websiteName}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">{tagline}</p>
            </div>

            {/* Login Card */}
            <div className="bg-card border border-border rounded-2xl shadow-lg p-7 sm:p-8 space-y-5">
              <div>
                <h2 className="text-2xl font-black text-foreground tracking-tight">
                  Staff &amp; Executive Portal
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Sign in to access lead CRM, AI voice conversations, and project inventory.
                </p>
              </div>

              {/* Quick Demo Credentials Bar */}
              <div className="rounded-xl border border-border bg-secondary/60 p-3 space-y-2">
                <div className="text-[11px] font-semibold text-muted-foreground">
                  Quick demo credentials:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("admin")}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer shadow-2xs"
                  >
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>Super Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("employee")}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer shadow-2xs"
                  >
                    <span className="size-1.5 rounded-full bg-accent" />
                    <span>Sales Officer</span>
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive"
                  >
                    {formError}
                  </div>
                )}

                {/* Email */}
                <div className="space-y-1">
                  <label
                    htmlFor="email"
                    className="block text-xs font-bold text-foreground"
                  >
                    Work Email
                  </label>
                  <div className="relative">
                    <HiOutlineEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      placeholder="admin@vistara.ai"
                      {...emailField}
                      onChange={handleEmailChange}
                      className="pl-10 text-xs h-10 rounded-xl"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs font-medium text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-xs font-bold text-foreground"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Demo Access", {
                          description:
                            "Use Admin@123 or click the quick demo buttons above.",
                        })
                      }
                      className="text-xs font-medium text-accent hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      {...passwordField}
                      onChange={handlePasswordChange}
                      className="pl-10 pr-9 text-xs h-10 rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <HiOutlineEyeSlash className="w-4 h-4" />
                      ) : (
                        <HiOutlineEye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs font-medium text-destructive">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <>
                      <CgSpinner className="w-4 h-4 animate-spin" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in to Portal</span>
                      <HiOutlineArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-2">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  <IoArrowBack className="size-3.5" />
                  <span>Back to Public Property Marketplace</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Left Footer */}
          <div className="w-full text-[11px] text-muted-foreground py-3 border-t border-border mt-4 flex items-center justify-between">
            <span>© {new Date().getFullYear()} Vistara AI</span>
            <span>MahaRERA Compliant Portal</span>
          </div>
        </section>

        {/* ── RIGHT SECTION: BRAND & ARCHITECTURAL SHOWCASE (55%) ── */}
        <section className="hidden lg:flex lg:w-[55%] xl:w-[60%] flex-col justify-between p-12 xl:p-16 bg-[#0B0F19] text-white">
          <div className="my-auto max-w-lg mx-auto flex flex-col items-center text-center py-6 space-y-6">
            {/* Logo Emblem */}
            <div className="size-20 rounded-2xl bg-card/10 border border-white/15 shadow-md flex items-center justify-center p-3 transition-transform hover:scale-105">
              <img
                src={logoImg}
                alt={`${websiteName} Logo`}
                className="size-full object-contain rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl font-black tracking-tight text-white">
                Vistara <span className="text-accent font-bold">AI</span>
              </h1>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">
                {tagline}
              </p>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-300 max-w-md">
              A centralized conversational voice CRM connecting prospective home buyers with verified builders through low-latency Marathi, Hindi, and English voice assistants.
            </p>

            {/* 3 Capability Cards */}
            <div className="grid grid-cols-3 gap-3.5 w-full pt-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-left shadow-xs">
                <div className="size-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center mb-2">
                  <HiOutlineShieldCheck className="w-4.5 h-4.5" />
                </div>
                <p className="text-xs font-bold text-white">Role Audits</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Admin &amp; Employee RBAC</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-left shadow-xs">
                <div className="size-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center mb-2">
                  <HiOutlineCpuChip className="w-4.5 h-4.5" />
                </div>
                <p className="text-xs font-bold text-white">Bilingual Voice</p>
                <p className="text-[10px] text-slate-400 mt-0.5">मराठी · Hindi · English</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-left shadow-xs">
                <div className="size-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center mb-2">
                  <HiOutlineCircleStack className="w-4.5 h-4.5" />
                </div>
                <p className="text-xs font-bold text-white">100% RERA</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Zero Hallucinations</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-white/10 pt-4">
            <p>© {new Date().getFullYear()} Vistara AI. Where Real Estate Meets AI.</p>
            <p>Developed with VCODE.DEV</p>
          </div>
        </section>
      </div>
    </div>
  );
}

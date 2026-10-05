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

import { useAuth } from "@/features/auth/authContext";
import { apiError } from "@/components/reusables";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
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
    <div className="min-h-screen w-full relative overflow-hidden bg-[#F8FAFC] dark:bg-background text-slate-800 dark:text-foreground font-sans antialiased flex flex-col justify-between selection:bg-sky-500/20 selection:text-sky-600">
      {/* Background Ambient Glows and Grid with Azure-to-Cyan Palette */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 sm:w-200 sm:h-200 rounded-full bg-sky-500/10 dark:bg-sky-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 sm:w-200 sm:h-200 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />

        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
          style={{
            backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* Main Layout (Left: Login Form 45%, Right: Brand Showcase 55%) */}
      <div className="relative z-10 min-h-screen flex flex-col lg:flex-row w-full">
        {/* ── LEFT SECTION: LOGIN FORM (45%) ── */}
        <section className="relative w-full lg:w-[45%] xl:w-[40%] min-h-screen flex flex-col justify-between items-center px-6 py-8 sm:px-10 border-r border-slate-200/60 dark:border-border/60">
          <div className="w-full max-w-sm my-auto">
            {/* Mobile Brand Header */}
            <div className="lg:hidden flex flex-col items-center mb-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-sm flex items-center justify-center p-2 mb-2.5">
                <img
                  src={logoImg}
                  alt={`${websiteName} Logo`}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-foreground">
                {websiteName}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">{tagline}</p>
            </div>

            {/* Login Card */}
            <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-2xl shadow-xl shadow-sky-950/[0.03] dark:shadow-black/20 p-7 sm:p-8">
              <div className="mb-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-foreground tracking-tight">
                    Welcome back
                  </h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-muted-foreground mt-1 font-medium">
                  Sign in to access the {websiteName} portal.
                </p>
              </div>

              {/* Quick Demo Credentials Bar */}
              <div className="mb-5 rounded-xl border border-border/70 bg-muted/30 p-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground mb-1.5">
                  <span>Quick demo login:</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("admin")}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("employee")}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    <span className="size-1.5 rounded-full bg-cyan-500" />
                    <span>Employee</span>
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
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-slate-700 dark:text-foreground/80 mb-1"
                  >
                    Work Email Address
                  </label>
                  <div className="relative">
                    <HiOutlineEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-muted-foreground pointer-events-none" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      placeholder="admin@vistara.ai"
                      {...emailField}
                      onChange={handleEmailChange}
                      className="pl-10"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="password"
                      className="block text-xs font-semibold text-slate-700 dark:text-foreground/80"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Password Reset", {
                          description:
                            "For demo access use Admin@123 or contact your Vistara administrator.",
                        })
                      }
                      className="text-xs font-medium text-primary hover:underline transition-colors cursor-pointer"
                    >
                      Reset password?
                    </button>
                  </div>
                  <div className="relative">
                    <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-muted-foreground pointer-events-none" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      {...passwordField}
                      onChange={handlePasswordChange}
                      className="pl-10 pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-foreground transition-colors cursor-pointer rounded"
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
                    <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group w-full h-10 mt-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <>
                      <CgSpinner className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in to Portal</span>
                      <HiOutlineArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-border" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white dark:bg-card px-2 text-slate-400 dark:text-muted-foreground font-medium">
                    or continue with
                  </span>
                </div>
              </div>

              {/* Continue with Google Button */}
              <button
                type="button"
                onClick={() =>
                  toast.info("Google Workspace SSO", {
                    description: "SSO is pre-configured for verified real estate builder domains.",
                  })
                }
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-border bg-white dark:bg-sidebar hover:bg-sidebar/80 dark:hover:bg-sidebar/80 text-slate-700 dark:text-foreground text-sm font-semibold shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
              >
                <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Continue with Google Workspace</span>
              </button>

              <div className="mt-4 text-center">
                <Link
                  to="/properties"
                  className="text-xs font-semibold text-primary hover:underline transition-colors"
                >
                  ← Back to Public Property Website
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile Footer */}
          <div className="lg:hidden w-full text-center text-xs text-slate-400 dark:text-muted-foreground py-3 border-t border-slate-200/60 dark:border-border/60 mt-4 flex items-center justify-between gap-1.5">
            <span>© {new Date().getFullYear()} {websiteName}</span>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <span className="font-medium text-slate-700 dark:text-foreground">
                Where Real Estate Meets AI
              </span>
            </div>
          </div>

          <div className="mt-auto mb-2 text-center absolute bottom-1 left-1/2 transform -translate-x-1/2">
            <p className="text-[11px] text-slate-400 dark:text-muted-foreground">
              Version 1.0.0
            </p>
          </div>
        </section>

        {/* ── RIGHT SECTION: BRAND & HERO SHOWCASE (55%) ── */}
        <section className="hidden lg:flex lg:w-[55%] xl:w-[60%] flex-col justify-between p-12 xl:p-16 bg-white/40 dark:bg-card/40 backdrop-blur-xs">


          {/* Center Showcase */}
          <div className="my-auto max-w-lg mx-auto flex flex-col items-center text-center py-6">
            {/* Logo Emblem */}
            <div className="w-22 h-22 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-md flex items-center justify-center p-3 mb-6 transition-transform hover:scale-105">
              <img
                src={logoImg}
                alt={`${websiteName} Logo`}
                className="w-full h-full object-contain rounded-xl filter drop-shadow-xs"
              />
            </div>

            {/* Title */}
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
              Vistara<span className="text-primary font-bold">.ai</span>
            </h1>

            {/* Tagline */}
            <p className="mt-1 text-sm font-bold uppercase tracking-wider text-primary">
              {tagline}
            </p>

            {/* Description */}
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-muted-foreground max-w-md">
              A centralized conversational voice platform and CRM connecting prospective home buyers
              with verified builders through low-latency Marathi, Hindi, and English voice assistants.
            </p>

            {/* 3 Capability Cards with Electric Azure & Cyan Themed Accents */}
            <div className="grid grid-cols-3 gap-3.5 w-full mt-8">
              <div className="rounded-xl border border-slate-200 dark:border-border bg-white/80 dark:bg-card/80 p-3.5 text-left shadow-xs transition-all hover:border-primary/50">
                <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-500/10 text-primary flex items-center justify-center mb-2.5">
                  <HiOutlineShieldCheck className="w-4.5 h-4.5" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-foreground">
                  Secure Access
                </p>
                <p className="text-[11px] text-slate-500 dark:text-muted-foreground mt-0.5">
                  Role-based lead audits
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-border bg-white/80 dark:bg-card/80 p-3.5 text-left shadow-xs transition-all hover:border-cyan-500/50">
                <div className="w-8 h-8 rounded-lg bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-2.5">
                  <HiOutlineCpuChip className="w-4.5 h-4.5" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-foreground">
                  Bilingual Voice AI
                </p>
                <p className="text-[11px] text-slate-500 dark:text-muted-foreground mt-0.5">
                  मराठी · Hindi · English
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-border bg-white/80 dark:bg-card/80 p-3.5 text-left shadow-xs transition-all hover:border-primary/50">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2.5">
                  <HiOutlineCircleStack className="w-4.5 h-4.5" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-foreground">
                  100% Verified
                </p>
                <p className="text-[11px] text-slate-500 dark:text-muted-foreground mt-0.5">
                  MahaRERA builder data
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Footer */}
          <div className="flex items-center justify-between pt-4 text-[11px] text-slate-500 dark:text-muted-foreground">
            <p>
              © {new Date().getFullYear()}{" "}
              <span className="font-medium text-slate-900 dark:text-foreground">
                {websiteName}
              </span>
              . All rights reserved.
            </p>

            <p className="font-medium text-slate-500 dark:text-muted-foreground">
              Powered by{" "}
              <a
                href="https://vcode.dev/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-slate-900 dark:text-foreground transition-colors hover:text-primary underline underline-offset-4 decoration-primary/40"
              >
                VCODE.DEV
              </a>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

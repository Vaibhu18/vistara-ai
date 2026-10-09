import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineArrowRight,
  HiOutlineShieldCheck,
  HiOutlineMicrophone,
  HiOutlineCheckBadge,
  HiOutlineCodeBracket,
} from "react-icons/hi2";
import { CgSpinner } from "react-icons/cg";
import { IoArrowBack } from "react-icons/io5";
import logoImg from "@/assets/logo-mark.png";

import { useAuth } from "@/features/auth/authContext";
import { apiError } from "@/components/reusables";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

const WEBSITE_NAME = "Vistara AI";
const COMPANY_NAME = "VCODE.DEV";
const TAGLINE = "Where Real Estate Meets AI";

const DEMO = import.meta.env.DEV
  ? [
      { label: "Admin", email: "admin@vistara.ai", password: "Admin@123", dot: "bg-emerald-500" },
      { label: "Employee", email: "employee@vistara.ai", password: "Employee@123", dot: "bg-accent" },
    ]
  : [];

const FEATURES = [
  { icon: HiOutlineShieldCheck, title: "Secure access", sub: "Role-based & audited" },
  { icon: HiOutlineMicrophone, title: "Voice AI", sub: "मराठी · हिंदी · English" },
  { icon: HiOutlineCheckBadge, title: "Verified data", sub: "The AI never guesses" },
];

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: DEMO[0]?.email || "", password: DEMO[0]?.password || "" },
  });

  const dest = location.state?.from?.pathname || "/dashboard";
  if (!isLoading && isAuthenticated) return <Navigate to={dest} replace />;

  const emailField = register("email");
  const passwordField = register("password");

  const onChangeField = (field, name) => (event) => {
    if (errors[name]) clearErrors(name);
    setFormError("");
    field.onChange(event);
  };

  const onSubmit = async (values) => {
    setFormError("");
    try {
      const user = await login(values);
      toast.success("Welcome back", { description: `Signed in as ${user.name}` });
      navigate(dest, { replace: true });
    } catch (err) {
      const msg = apiError(err, "We couldn't sign you in. Please check your credentials.");
      setFormError(msg);
      toast.error("Sign-in failed", { description: msg });
    }
  };

  const fillDemo = (d) => {
    setValue("email", d.email);
    setValue("password", d.password);
    clearErrors();
    setFormError("");
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-background font-sans text-foreground antialiased selection:bg-accent/25">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-accent/10 blur-3xl sm:size-[50rem]" />
        <div className="absolute -right-32 -bottom-32 size-96 rounded-full bg-sky-500/10 blur-3xl sm:size-[50rem]" />
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
          style={{
            backgroundImage: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-dvh w-full flex-col lg:flex-row">
        <section className="relative flex min-h-dvh w-full flex-col items-center justify-between border-border/60 px-6 py-8 sm:px-10 lg:w-[45%] lg:border-r xl:w-[40%]">
          <div className="flex w-full max-w-sm justify-end lg:hidden">
            <ThemeToggle />
          </div>

          <div className="my-auto w-full max-w-sm py-6">
            <div className="mb-6 flex flex-col items-center text-center lg:hidden">
              <div className="mb-2.5 flex size-16 items-center justify-center rounded-2xl border border-border bg-card p-2 shadow-sm">
                <img src={logoImg} alt={`${WEBSITE_NAME} logo`} className="size-full rounded-xl object-contain" />
              </div>
              <h1 className="text-xl font-bold">
                Vistara <span className="text-accent">AI</span>
              </h1>
              <p className="mt-0.5 text-xs text-muted-foreground">{TAGLINE}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-7 shadow-xl shadow-black/[0.04] dark:shadow-black/30 sm:p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
                <p className="mt-1 text-sm font-medium text-muted-foreground">Sign in to the {WEBSITE_NAME} staff portal.</p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {formError && (
                  <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                    {formError}
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="mb-1 block text-xs font-semibold text-foreground/80">
                    Work email
                  </label>
                  <div className="relative">
                    <HiOutlineEnvelope className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      placeholder="you@company.com"
                      aria-invalid={!!errors.email}
                      {...emailField}
                      onChange={onChangeField(emailField, "email")}
                      className="h-10 pl-10"
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-xs font-medium text-destructive">{errors.email.message}</p>}
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="password" className="block text-xs font-semibold text-foreground/80">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => toast.info("Password reset", { description: "Ask your administrator to reset your password." })}
                      className="cursor-pointer text-xs font-medium text-accent transition-colors hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <HiOutlineLockClosed className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      aria-invalid={!!errors.password}
                      {...passwordField}
                      onChange={onChangeField(passwordField, "password")}
                      className="h-10 pr-10 pl-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded text-muted-foreground transition-colors hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <HiOutlineEyeSlash className="size-4" /> : <HiOutlineEye className="size-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs font-medium text-destructive">{errors.password.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <CgSpinner className="size-4 animate-spin" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in to portal</span>
                      <HiOutlineArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>

              {DEMO.length > 0 && (
                <div className="mt-5">
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-card px-2 font-medium text-muted-foreground">dev demo accounts</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {DEMO.map((d) => (
                      <button
                        key={d.label}
                        type="button"
                        onClick={() => fillDemo(d)}
                        className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background text-sm font-semibold shadow-xs transition hover:bg-muted active:scale-[0.99]"
                      >
                        <span className={`size-1.5 rounded-full ${d.dot}`} />
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 text-center">
                <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  <IoArrowBack className="size-3.5" />
                  Back to properties
                </Link>
              </div>
            </div>
          </div>

          <div className="flex w-full items-center justify-between gap-2 border-t border-border/60 py-3 text-xs text-muted-foreground lg:hidden">
            <span>© {new Date().getFullYear()} {WEBSITE_NAME}</span>
            <span>
              Powered by <span className="font-semibold text-foreground">{COMPANY_NAME}</span>
            </span>
          </div>

          <p className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-xs text-muted-foreground lg:block">Version 1.0.0</p>
        </section>

        <section className="hidden flex-col justify-between bg-card/40 p-12 backdrop-blur-xs lg:flex lg:w-[55%] xl:w-[60%] xl:p-16">
          <div className="flex items-center justify-end gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-card p-1.5 text-accent shadow-xs">
              <HiOutlineCodeBracket className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wider uppercase">{COMPANY_NAME}</p>
              <p className="text-[11px] font-medium text-muted-foreground">Crafting Modern Software Solutions</p>
            </div>
            <ThemeToggle className="ml-2" />
          </div>

          <div className="mx-auto my-auto flex max-w-lg flex-col items-center py-6 text-center">
            <div className="mb-6 flex size-20 items-center justify-center rounded-2xl border border-border bg-card p-2.5 shadow-sm">
              <img src={logoImg} alt={`${WEBSITE_NAME} logo`} className="size-full rounded-xl object-contain" />
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight">
              Vistara <span className="text-accent">AI</span>
            </h1>
            <p className="mt-1.5 text-xs font-bold tracking-wider text-accent uppercase">{TAGLINE}</p>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              One place to manage properties, leads and AI voice conversations — so your team follows up on the right buyers, faster.
            </p>

            <div className="mt-8 grid w-full grid-cols-3 gap-3.5">
              {FEATURES.map(({ icon: Icon, title, sub }) => (
                <div key={title} className="rounded-xl border border-border bg-card/80 p-3.5 text-left shadow-xs transition-all hover:border-accent/50">
                  <div className="mb-2.5 flex size-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Icon className="size-4" />
                  </div>
                  <p className="text-xs font-bold">{title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 text-[11px] text-muted-foreground">
            <p>
              © {new Date().getFullYear()} <span className="font-medium text-foreground">{WEBSITE_NAME}</span>
            </p>
            <p className="font-medium">
              Powered by <span className="font-semibold text-foreground">{COMPANY_NAME}</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

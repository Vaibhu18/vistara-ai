import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigate, useLocation, useNavigate, Link } from "react-router-dom";
import { IoEye, IoEyeOff, IoShieldCheckmarkOutline, IoSparklesOutline } from "react-icons/io5";
import { toast } from "sonner";
import logo from "@/assets/logo-mark.png";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/form/Field";
import { useAuth } from "@/features/auth/authContext";
import { apiError } from "@/components/reusables";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const dest = location.state?.from?.pathname || "/dashboard";

  if (!isLoading && isAuthenticated) return <Navigate to={dest} replace />;

  const onSubmit = async (values) => {
    setFormError("");
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
      navigate(dest, { replace: true });
    } catch (err) {
      setFormError(apiError(err, "We couldn't sign you in. Please check your credentials."));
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
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8 space-y-6">
        <div className="text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-cyan-400 p-2 shadow-md">
            <img src={logo} alt="Vistara AI" className="size-full object-contain filter brightness-110" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">Staff Portal Login</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Access properties, real-time leads, and Gemini AI voice conversation summaries.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError && (
            <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
              {formError}
            </div>
          )}

          <TextField
            label="Email Address"
            type="email"
            autoComplete="username"
            placeholder="admin@vistara.ai"
            error={errors.email?.message}
            {...register("email")}
          />

          <div className="relative">
            <TextField
              label="Password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-[38px] text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {show ? <IoEyeOff className="size-4" /> : <IoEye className="size-4" />}
            </button>
          </div>

          <Button
            type="submit"
            className="h-11 w-full rounded-xl font-bold shadow-md shadow-primary/20 hover:shadow-lg transition cursor-pointer"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing In…" : "Sign In to Dashboard"}
          </Button>

          {/* Development quick demo credentials helper */}
          <div className="rounded-xl border border-dashed border-border bg-muted/40 p-3 text-center space-y-1.5">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Seed Credentials (Quick Fill)
            </p>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => fillDemo("admin")}
                className="rounded-lg bg-background px-2.5 py-1 text-xs font-medium text-foreground border border-border hover:border-primary cursor-pointer shadow-2xs"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo("employee")}
                className="rounded-lg bg-background px-2.5 py-1 text-xs font-medium text-foreground border border-border hover:border-primary cursor-pointer shadow-2xs"
              >
                Employee
              </button>
            </div>
          </div>
        </form>

        <div className="border-t border-border pt-4 text-center">
          <Link to="/" className="text-xs font-medium text-muted-foreground hover:text-primary transition">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

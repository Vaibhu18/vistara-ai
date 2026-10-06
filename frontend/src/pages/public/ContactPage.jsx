import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  IoLocationOutline,
  IoCallOutline,
  IoMailOutline,
  IoTimeOutline,
  IoShieldCheckmarkOutline,
  IoCheckmarkCircle,
  IoBusinessOutline,
} from "react-icons/io5";
import { TextField, TextAreaField, SelectField } from "@/components/form/Field";
import { Button } from "@/components/ui/button";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(10, "Valid 10-digit mobile is required"),
  category: z.enum(["Home Buyer", "Developer / Builder", "Banking Partner", "General Inquiry"]),
  message: z.string().trim().min(10, "Please provide a brief message"),
});

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      category: "Home Buyer",
      message: "",
    },
  });

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    setSubmitted(true);
    toast.success("Message received", {
      description: "Our customer team will respond within 24 business hours.",
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Page Title */}
      <div className="max-w-2xl border-b border-border pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
          <IoMailOutline className="size-3.5" /> Direct Support &amp; Regional Offices
        </div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Contact Vistara AI
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
          Whether you are exploring a 2 BHK apartment in Pune or onboarding a multi-acre residential township, our team is at your service.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-12 items-start">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs">
          {!submitted ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1">
                <h2 className="text-xl font-bold tracking-tight text-foreground">Send a Direct Message</h2>
                <p className="text-xs text-muted-foreground">
                  Our regional property advisors will review your inquiry and follow up promptly.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="Full Name" required placeholder="Rahul Patil" error={errors.name?.message} {...register("name")} />
                <TextField label="Email Address" type="email" required placeholder="rahul@example.com" error={errors.email?.message} {...register("email")} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="Mobile Number" type="tel" required placeholder="98220 12345" error={errors.phone?.message} {...register("phone")} />
                <SelectField
                  label="Inquiry Type"
                  options={[
                    { value: "Home Buyer", label: "Home Buyer / Property Seeker" },
                    { value: "Developer / Builder", label: "Developer / Project Listing" },
                    { value: "Banking Partner", label: "Home Loan / Banking Partner" },
                    { value: "General Inquiry", label: "General Questions & Feedback" },
                  ]}
                  {...register("category")}
                />
              </div>

              <TextAreaField
                label="Message / Requirements"
                required
                rows={4}
                placeholder="Mention desired project, budget, or builder onboarding query…"
                error={errors.message?.message}
                {...register("message")}
              />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
              >
                {isSubmitting ? "Sending Message…" : "Send Message"}
              </Button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground pt-1">
                <IoShieldCheckmarkOutline className="size-3.5 text-accent" />
                <span>Zero third-party sharing • Respecting your communication privacy</span>
              </div>
            </form>
          ) : (
            <div className="py-12 text-center space-y-4">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 ring-8 ring-emerald-500/5">
                <IoCheckmarkCircle className="size-8" />
              </span>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground">Message Dispatched!</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Thank you for reaching out. We have received your submission and an authorized officer will follow up with verified documentation.
                </p>
              </div>
              <Button
                variant="outline"
                className="rounded-xl text-xs font-semibold"
                onClick={() => {
                  setSubmitted(false);
                  reset();
                }}
              >
                Send Another Message
              </Button>
            </div>
          )}
        </div>

        {/* Right Column: Office Locations & Channels */}
        <div className="lg:col-span-5 space-y-6">
          {/* Pune HQ */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-foreground font-bold text-sm">
              <IoBusinessOutline className="size-4 text-accent" />
              <span>Pune Executive Headquarters</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Vistara AI Technologies, Plot 88, Baner Link Road, Baner, Pune, Maharashtra 411045
            </p>
            <div className="pt-2 border-t border-border space-y-1.5 text-xs">
              <p className="flex items-center gap-2 text-muted-foreground">
                <IoCallOutline className="size-3.5 text-accent" />
                <span>+91 98220 12345 / +91 20 6789 0123</span>
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <IoMailOutline className="size-3.5 text-accent" />
                <span>contact@vistara.ai</span>
              </p>
            </div>
          </div>

          {/* Baramati Regional Office */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-foreground font-bold text-sm">
              <IoLocationOutline className="size-4 text-accent" />
              <span>Baramati Regional Office</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Survey No. 42, MIDC Bypass Tech Corridor, Baramati, District Pune, Maharashtra 413102
            </p>
            <div className="pt-2 border-t border-border space-y-1.5 text-xs">
              <p className="flex items-center gap-2 text-muted-foreground">
                <IoCallOutline className="size-3.5 text-accent" />
                <span>+91 98220 67890</span>
              </p>
            </div>
          </div>

          {/* Business Hours */}
          <div className="rounded-2xl border border-border bg-secondary/50 p-5 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-foreground font-bold">
              <IoTimeOutline className="size-4 text-accent" />
              <span>Operating Hours</span>
            </div>
            <p className="text-muted-foreground">
              Monday to Saturday: 9:30 AM – 7:00 PM IST
            </p>
            <p className="text-muted-foreground">
              Conversational Voice AI: <strong>24/7 Live Availability</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

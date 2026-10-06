import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  IoBusinessOutline,
  IoCheckmarkCircle,
  IoCallOutline,
  IoShieldCheckmarkOutline,
  IoSparklesOutline,
  IoClose,
} from "react-icons/io5";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TextField, TextAreaField, SelectField } from "@/components/form/Field";
import { Button } from "@/components/ui/button";

import { propertyRequestService } from "@/services/propertyRequest.service";
import { apiError } from "@/components/reusables";

const schema = z.object({
  developerName: z.string().trim().min(2, "Company or developer name is required"),
  contactPerson: z.string().trim().min(2, "Contact person name is required"),
  phone: z.string().trim().min(10, "Valid 10-digit phone number is required"),
  email: z.string().trim().email("Enter a valid official email address"),
  city: z.string().trim().min(2, "Primary project city is required"),
  projectType: z.enum(["Residential Towers", "Plotted Development", "Luxury Villas", "Commercial", "Mixed-Use"]),
  reraNumber: z.string().trim().optional(),
  message: z.string().max(500).optional(),
});

export default function PartnerModal({ open, onOpenChange }) {
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      developerName: "",
      contactPerson: "",
      phone: "",
      email: "",
      city: "Pune",
      projectType: "Residential Towers",
      reraNumber: "",
      message: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      const res = await propertyRequestService.submitRequest(data);
      const reqId = res.data?.data?.requestId || "";
      setApplicationId(reqId);
      setSubmitted(true);
      toast.success("Listing application submitted successfully", {
        description: "Our admin team will review your MahaRERA and project details to grant dashboard access.",
      });
    } catch (err) {
      toast.error(apiError(err) || "Failed to submit listing request. Please try again.");
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    if (submitted) {
      setTimeout(() => {
        setSubmitted(false);
        reset();
      }, 300);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg rounded-2xl p-6 border-border bg-card">
        {!submitted ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <DialogHeader className="text-left space-y-1.5 pr-8">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
                <IoBusinessOutline className="size-3.5" /> Builder & Developer Onboarding
              </div>
              <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                List Your Property on Vistara AI
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                Connect your RERA-registered developments to pre-screened buyers with 24/7 bilingual Marathi voice assistance and direct site-visit dispatch.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Developer / Entity Name"
                placeholder="e.g. Kohinoor Group"
                required
                error={errors.developerName?.message}
                {...register("developerName")}
              />
              <TextField
                label="Authorized Representative"
                placeholder="e.g. Amit Patil"
                required
                error={errors.contactPerson?.message}
                {...register("contactPerson")}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Official Mobile Number"
                type="tel"
                placeholder="98220 12345"
                required
                error={errors.phone?.message}
                {...register("phone")}
              />
              <TextField
                label="Official Corporate Email"
                type="email"
                placeholder="sales@developer.com"
                required
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Primary Project City"
                placeholder="e.g. Pune / Mumbai / Baramati"
                required
                error={errors.city?.message}
                {...register("city")}
              />
              <SelectField
                label="Project Category"
                options={[
                  { value: "Residential Towers", label: "Residential Towers" },
                  { value: "Plotted Development", label: "Plotted Development" },
                  { value: "Luxury Villas", label: "Luxury Villas" },
                  { value: "Commercial", label: "Commercial Hub" },
                  { value: "Mixed-Use", label: "Integrated Township" },
                ]}
                {...register("projectType")}
              />
            </div>

            <TextField
              label="MahaRERA Registration Number (Optional)"
              placeholder="e.g. P52100051420"
              error={errors.reraNumber?.message}
              {...register("reraNumber")}
            />

            <TextAreaField
              label="Inventory Overview / Units Available"
              rows={2}
              placeholder="Total units, configuration mix, expected possession timeline…"
              {...register("message")}
            />

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
              >
                {isSubmitting ? "Submitting Application…" : "Submit Partnership Request"}
              </Button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground pt-1">
              <IoShieldCheckmarkOutline className="size-3.5 text-accent" />
              <span>Strictly zero broker spam • Verified developer direct listing</span>
            </div>
          </form>
        ) : (
          <div className="space-y-4 py-4 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 ring-8 ring-emerald-500/5">
              <IoCheckmarkCircle className="size-8" />
            </span>
            <div className="space-y-1">
              <h3 className="text-xl font-bold tracking-tight text-foreground">
                Application Received!
              </h3>
              {applicationId && (
                <div className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-[11px] font-mono text-muted-foreground my-1">
                  Application ID: <span className="font-semibold text-foreground">{applicationId}</span>
                </div>
              )}
              <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Thank you for choosing Vistara AI. Our team will verify your MahaRERA filing and grant your dashboard credentials upon approval.
              </p>
            </div>
            <Button onClick={handleClose} className="rounded-xl px-6 h-10 font-medium">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

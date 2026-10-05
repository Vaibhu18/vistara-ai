import { useId } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function Label({ className, ...props }) {
  return <label className={cn("text-sm font-medium text-foreground", className)} {...props} />;
}

export function FieldShell({ label, error, hint, required, htmlFor, children, className }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && <span className="text-destructive"> *</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

/** Works with react-hook-form: <TextField label="Name" error={errors.name?.message} {...register("name")} /> */
export function TextField({ label, error, hint, required, className, id, ...props }) {
  const autoId = useId();
  const fid = id || props.name || autoId;
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} htmlFor={fid} className={className}>
      <Input id={fid} aria-invalid={!!error} className="h-10" {...props} />
    </FieldShell>
  );
}

export function TextAreaField({ label, error, hint, required, className, id, ...props }) {
  const autoId = useId();
  const fid = id || props.name || autoId;
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} htmlFor={fid} className={className}>
      <Textarea id={fid} aria-invalid={!!error} {...props} />
    </FieldShell>
  );
}

export function SelectField({ label, error, hint, required, className, id, options = [], placeholder, children, ...props }) {
  const autoId = useId();
  const fid = id || props.name || autoId;
  return (
    <FieldShell label={label} error={error} hint={hint} required={required} htmlFor={fid} className={className}>
      <select
        id={fid}
        aria-invalid={!!error}
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs transition focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-50"
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
        {children}
      </select>
    </FieldShell>
  );
}

/** Compact select used in filter bars (no label). */
export function FilterSelect({ className, options = [], placeholder, ...props }) {
  return (
    <select
      className={cn("h-9 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus-visible:ring-3 focus-visible:ring-ring/40", className)}
      {...props}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  );
}

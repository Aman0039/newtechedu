import type { ComponentProps, ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps { id: string; label: string; error?: string; hint?: string; children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode }

export function Field({ id, label, error, hint, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 text-base font-semibold">{label}</Label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": describedBy })}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}
export const FieldError = ({ id, children }: { id?: string; children: ReactNode }) => <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-destructive"><CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{children}</p>;

export const TextField = ({ id, label, error, hint, ...props }: { id: string; label: string; error?: string; hint?: string } & ComponentProps<"input">) =>
  <Field id={id} label={label} error={error} hint={hint}>{(aria) => <Input {...props} {...aria} />}</Field>;

export const selectClass = "h-12 w-full rounded-md border border-input bg-card px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";
export const SelectField = ({ id, label, error, hint, className, ...props }: { id: string; label: string; error?: string; hint?: string } & ComponentProps<"select">) =>
  <Field id={id} label={label} error={error} hint={hint}>{(aria) => <select {...props} {...aria} className={cn(selectClass, className)} />}</Field>;

/** Moves the reader to the first field that needs attention. */
export function focusFirstError(form: HTMLFormElement, errors: Record<string, string> | undefined) {
  const names = Object.keys(errors ?? {});
  const first = [...form.elements].find((element) => names.includes((element as HTMLInputElement).name));
  if (first instanceof HTMLElement) first.focus();
}

/** Hidden from people; bots tend to fill it in. */
export const Honeypot = () => <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>;

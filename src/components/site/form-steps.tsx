"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cleanPhone, PHONE_HELP } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { focusFirstError } from "./field";

type Errors = Record<string, string>;

/** A form shown one short part at a time. Every part stays in the page, so nothing typed is ever lost. */
export function useFormSteps() {
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => {
    if (!form.current) return; // Sent, and a thank-you message has taken its place.
    if (Object.keys(errors).length) focusFirstError(form.current, errors);
    else if (moved) form.current.querySelector<HTMLElement>(`[data-step="${step}"] input:checked, [data-step="${step}"] input`)?.focus();
  }, [step, moved, errors]);
  const go = (next: number) => { setErrors({}); setMoved(true); setStep(next); };
  /** Shows the errors, on the part that has the first of them. */
  const fail = (found: Errors = {}, parts: string[][]) => { setErrors(found); const at = parts.findIndex((names) => names.some((name) => found[name])); if (at >= 0) setStep(at); };
  const part = (index: number, className: string) => ({ "data-step": index, hidden: step !== index, className: cn(step === index && className, step === index && moved && "enter-side") });
  return { form, step, errors, setErrors, go, fail, part };
}

/** The first check of a name and number, before the server checks them again. */
export function contactErrors(data: FormData) {
  const found: Errors = {};
  if (String(data.get("name")).trim().length < 2) found.name = "Enter your full name";
  if (!cleanPhone(String(data.get("phone")))) found.phone = PHONE_HELP;
  return found;
}

/** Shows how far along the form is. With onPick, every part can be opened directly. */
export function FormSteps({ names, step, onPick, className }: { names: string[]; step: number; onPick?: (step: number) => void; className?: string }) {
  const many = names.length > 4; // Closer together on a narrow phone.
  return (
    <ol className={cn("flex items-center gap-2.5 text-sm font-semibold", many && "max-sm:gap-1", className)}>
      {names.map((name, index) => {
        const label = <><span className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300", index <= step ? "border-primary bg-primary text-primary-foreground" : "border-input")}>{index < step ? <Check className="size-4" aria-hidden="true" /> : index + 1}</span><span className={cn(index !== step && "max-sm:sr-only")}>{name}</span></>;
        return (
          <li key={name} aria-current={index === step ? "step" : undefined} className={cn("flex items-center gap-2", many && "max-sm:gap-1", index < names.length - 1 && "flex-1", index > step && "text-muted-foreground")}>
            {onPick ? <button type="button" onClick={() => onPick(index)} className="flex min-h-11 min-w-7 items-center gap-2 hover:text-foreground">{label}</button> : label}
            {index < names.length - 1 && <span aria-hidden="true" className="relative h-0.5 flex-1 overflow-hidden rounded bg-border"><span className={cn("absolute inset-0 origin-left bg-primary transition-transform duration-500 motion-reduce:transition-none", step <= index && "scale-x-0")} /></span>}
          </li>
        );
      })}
    </ol>
  );
}

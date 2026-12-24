"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { requestPdf } from "@/features/public-actions";
import { cleanPhone, PHONE_HELP } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { CourseChoice } from "./course-choice";
import { FieldError, focusFirstError, Honeypot, TextField } from "./field";

const steps = [
  { name: "Details", title: "Where can we reach you?", text: "Under 18? Please ask a parent to fill this in with their own number." },
  { name: "Course", title: "Choose a course", text: "" },
  { name: "Finish", title: "Almost done", text: "Your PDF downloads right after this." },
];

/** Three short steps, so the whole form fits on a phone without scrolling. The server checks everything again. */
export function PdfForm({ id, title, onReady, onBusy }: { id: string; title: string; onReady: (url: string) => void; onBusy: (busy: boolean) => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  useEffect(() => {
    if (Object.keys(errors).length) focusFirstError(form.current!, errors);
    else if (moved) form.current!.querySelector<HTMLElement>(`[data-step="${step}"] input:checked, [data-step="${step}"] input`)?.focus();
  }, [step, moved, errors]);

  const go = (next: number) => { setErrors({}); setError(""); setMoved(true); setStep(next); };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (step === 0) {
      const found: Record<string, string> = {};
      if (String(data.get("name")).trim().length < 2) found.name = "Enter your full name";
      if (!cleanPhone(String(data.get("phone")))) found.phone = PHONE_HELP;
      if (Object.keys(found).length) setErrors(found); else go(1);
      return;
    }
    if (step === 1) {
      if (data.get("course")) go(2); else setErrors({ course: "Choose a course, or “Not sure yet”" });
      return;
    }
    data.set("resourceId", id);
    onBusy(true);
    start(async () => {
      setError(""); setErrors({});
      const result = await requestPdf(data).catch(() => ({ ok: false as const, error: "No connection. Check your internet and try again.", fieldErrors: undefined }));
      onBusy(false);
      if (result.ok) { onReady(result.data.url); return; }
      setError(result.error); setErrors(result.fieldErrors ?? {});
      if (result.fieldErrors?.name || result.fieldErrors?.phone) setStep(0);
      else if (result.fieldErrors?.course) setStep(1);
    });
  };
  const panel = cn("grid gap-3 sm:gap-4", moved && "enter-side");

  return (
    <div className="p-5 sm:p-8 lg:px-10">
      <DialogTitle className="pr-10 text-[1.375rem] leading-tight sm:text-3xl">{steps[step]!.title}</DialogTitle>
      <DialogDescription className={cn("mt-1.5 text-base leading-snug", !steps[step]!.text && "sr-only")}>{steps[step]!.text || `To get ${title}`}</DialogDescription>
      <ol className="my-4 flex items-center gap-2.5 text-sm font-semibold sm:my-5">
        {steps.map(({ name }, index) => (
          <li key={name} aria-current={index === step ? "step" : undefined} className={cn("flex items-center gap-2", index < steps.length - 1 && "flex-1", index > step && "text-muted-foreground")}>
            <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors", index <= step ? "border-primary bg-primary text-white" : "border-input")}>{index < step ? <Check className="size-4" aria-hidden="true" /> : index + 1}</span><span className={cn(index !== step && "max-sm:sr-only")}>{name}</span>
            {index < steps.length - 1 && <span aria-hidden="true" className="relative h-0.5 flex-1 overflow-hidden rounded bg-border"><span className={cn("absolute inset-0 origin-left bg-primary transition-transform duration-500 motion-reduce:transition-none", step <= index && "scale-x-0")} /></span>}
          </li>
        ))}
      </ol>
      <form ref={form} onSubmit={submit} noValidate className="relative">
        <div data-step="0" hidden={step !== 0} className={cn(step === 0 && panel)}>
          <TextField id="pdf-name" name="name" label="Full name" autoComplete="name" error={errors.name} />
          <TextField id="pdf-phone" name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
        </div>
        <div data-step="1" hidden={step !== 1} className={cn(step === 1 && panel)}><CourseChoice id="pdf-course" error={errors.course} unsure hideLegend /></div>
        <div data-step="2" hidden={step !== 2} className={cn(step === 2 && panel)}>
          <TextField id="pdf-email" name="email" label="Email (optional)" type="email" autoComplete="email" error={errors.email} />
          <div className="rounded-lg bg-secondary p-3 leading-snug sm:p-4"><label className="flex items-start gap-3"><input type="checkbox" name="consent" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "pdf-consent-error" : undefined} className="mt-0.5 size-5 shrink-0 accent-primary" /><span>I am 18 or older, and New Tech may contact me about its courses.</span></label><Link href="/privacy" target="_blank" className="ml-8 mt-1.5 inline-block font-semibold text-primary underline underline-offset-4">How we use your details</Link>{errors.consent && <FieldError id="pdf-consent-error">{errors.consent}</FieldError>}</div>
        </div>
        <Honeypot />
        <div role="alert">{error && <div className="mt-4"><FieldError>{error}</FieldError></div>}</div>
        <div className="mt-4 flex gap-3 sm:mt-5">
          {step > 0 && <Button type="button" variant="outline" size="lg" className="px-4 sm:px-6" disabled={pending} onClick={() => go(step - 1)}><ArrowLeft />Back</Button>}
          <Button type="submit" size="lg" className="min-w-0 flex-1 px-4" disabled={pending}>{step < 2 ? <>Continue<ArrowRight /></> : <>{pending ? <LoaderCircle className="animate-spin" /> : <Download />}Download PDF</>}</Button>
        </div>
      </form>
    </div>
  );
}

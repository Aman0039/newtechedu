"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CourseOption } from "@/features/courses";
import { requestPdf } from "@/features/public-actions";
import { answerInTime, emailCentre } from "@/lib/email-centre";
import { reportProblem } from "@/lib/report-problem";
import { cn } from "@/lib/utils";
import { CourseChoice } from "./course-choice";
import { FieldError, Honeypot, TextField } from "./field";
import { contactErrors, FormSteps, useFormSteps } from "./form-steps";

const steps = [
  { name: "Details", title: "Where can we reach you?", text: "Under 18? Please ask a parent to fill this in with their own number." },
  { name: "Course", title: "Choose a course", text: "" },
  { name: "Finish", title: "Almost done", text: "Your PDF downloads right after this." },
];

/** Three short steps, so the whole form fits on a phone without scrolling. The server checks everything again. */
export function PdfForm({ courses, id, title, onReady, onBusy }: { courses: CourseOption[]; id: string; title: string; onReady: (url: string) => void; onBusy: (busy: boolean) => void }) {
  const { form, step, errors, setErrors, go, fail, part } = useFormSteps();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const move = (next: number) => { setError(""); go(next); };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (step === 0) {
      const found = contactErrors(data);
      if (Object.keys(found).length) setErrors(found); else move(1);
      return;
    }
    if (step === 1) {
      if (data.get("course")) move(2); else setErrors({ course: "Choose a course, or “Not sure yet”" });
      return;
    }
    data.set("resourceId", id);
    onBusy(true);
    start(async () => {
      setError(""); setErrors({});
      const result = await answerInTime(requestPdf(data)); // null: the server could not be reached, so there is no PDF, but the email may still arrive.
      if (!result) {
        const emailed = await emailCentre(data, { note: `asked for the PDF: ${title}` });
        if (!emailed) reportProblem("pdf", "A PDF request was lost: it could not be saved or emailed.");
        onBusy(false);
        setError(emailed ? "We have your details, but the PDF could not be prepared. Please try again in a few minutes." : "No connection. Check your internet and try again.");
        return;
      }
      if (result.ok) {
        const { url, saved, phone } = result.data;
        const emailed = emailCentre(data, { phone, note: `asked for the PDF: ${title}` });
        const arrived = saved || (await emailed); // Either way is enough, as in the enquiry form.
        onBusy(false);
        if (arrived) onReady(url); else { reportProblem("pdf", "A PDF request was lost: it could not be saved or emailed."); setError("We could not save your details. Please try again, or call us."); }
        return;
      }
      onBusy(false);
      setError(result.error); fail(result.fieldErrors, [["name", "phone"], ["course"]]);
    });
  };
  const panel = "grid gap-3 sm:gap-4";

  return (
    <div className="p-5 sm:p-8 lg:px-10 in-data-tight:py-4">
      <DialogTitle className="pr-10 text-[1.375rem] leading-tight sm:text-3xl">{steps[step]!.title}</DialogTitle>
      <DialogDescription className={cn("mt-1.5 text-base leading-snug", !steps[step]!.text && "sr-only")}>{steps[step]!.text || `To get ${title}`}</DialogDescription>
      <FormSteps names={steps.map(({ name }) => name)} step={step} className="my-4 sm:my-5 in-data-tight:my-3" />
      <form ref={form} onSubmit={submit} noValidate className="relative">
        <div {...part(0, panel)}>
          <TextField id="pdf-name" name="name" label="Full name" autoComplete="name" error={errors.name} />
          <TextField id="pdf-phone" name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
        </div>
        <div {...part(1, panel)}><CourseChoice courses={courses} id="pdf-course" error={errors.course} unsure hideLegend /></div>
        <div {...part(2, panel)}>
          <TextField id="pdf-email" name="email" label="Email (optional)" type="email" autoComplete="email" error={errors.email} />
          <div className="rounded-lg bg-secondary p-3 leading-snug sm:p-4"><label className="flex items-start gap-3"><input type="checkbox" name="consent" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "pdf-consent-error" : undefined} className="mt-0.5 size-5 shrink-0 accent-primary" /><span>I am 18 or older, and New Tech may contact me about its courses.</span></label><Link href="/privacy" target="_blank" className="ml-8 mt-1.5 inline-block font-semibold text-primary underline underline-offset-4">How we use your details</Link>{errors.consent && <FieldError id="pdf-consent-error">{errors.consent}</FieldError>}</div>
        </div>
        <Honeypot />
        <div role="alert">{error && <div className="mt-4"><FieldError>{error}</FieldError></div>}</div>
        <div className="mt-4 flex gap-3 sm:mt-5">
          {step > 0 && <Button type="button" variant="outline" size="lg" className="px-4 sm:px-6" disabled={pending} onClick={() => move(step - 1)}><ArrowLeft />Back</Button>}
          <Button type="submit" size="lg" className="min-w-0 flex-1 px-4" disabled={pending}>{step < 2 ? <>Continue<ArrowRight /></> : <>{pending ? <LoaderCircle className="animate-spin" /> : <Download />}Download PDF</>}</Button>
        </div>
      </form>
    </div>
  );
}

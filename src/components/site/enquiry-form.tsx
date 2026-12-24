"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendEnquiry } from "@/features/public-actions";
import { site, telLink } from "@/features/site";
import { CourseChoice } from "./course-choice";
import { DrawnMark } from "./drawn-mark";
import { FieldError, Honeypot, TextField } from "./field";
import { contactErrors, FormSteps, useFormSteps } from "./form-steps";

/** Emails the centre. The server has already kept a copy, so this is a notification. */
async function emailCopy(form: FormData, phone: string) {
  const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
  if (!service || !template || !publicKey) return false;
  try {
    const { default: emailjs } = await import("@emailjs/browser");
    await emailjs.send(service, template, { user_name: form.get("name"), user_email: form.get("email") || "Not given", user_phone: phone, course_name: form.get("course") }, publicKey);
    return true;
  } catch { return false; }
}

/** The message is much shorter than the form, so without this a phone would be left looking at the footer. */
const arrive = (message: HTMLElement | null) => { message?.focus({ preventScroll: true }); message?.scrollIntoView({ block: "center" }); };

/** Two short steps: who is asking, then which course. */
export function EnquiryForm({ course }: { /** Already chosen, on that course's own page. */ course?: string }) {
  const { form, step, errors, setErrors, go, fail, part } = useFormSteps();
  const [pending, start] = useTransition();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    if (step === 0) { const found = contactErrors(data); if (Object.keys(found).length) setErrors(found); else go(1); return; }
    start(async () => {
      setErrors({});
      const result = await sendEnquiry(data).catch(() => ({ ok: false as const, error: "No connection. Check your internet and try again.", fieldErrors: undefined }));
      if (!result.ok) { setError(result.error); fail(result.fieldErrors, [["name", "phone", "email"], ["course"]]); return; }
      const emailed = data.get("website") ? true : await emailCopy(data, result.data.phone);
      if (!result.data.saved && !emailed) { setError("Your enquiry could not be sent. Please try again, or call us."); return; }
      setSent(true);
    });
  };

  if (sent) return (
    <div role="status" ref={arrive} tabIndex={-1} className="grid min-h-96 place-content-center justify-items-center py-10 text-center outline-none"><DrawnMark className="size-24" /><h3 className="mt-6 text-3xl">Enquiry sent</h3><p className="mt-3 max-w-sm text-lg text-muted-foreground">We will call you to talk about the course and the next batch.</p><Button variant="outline" className="mt-6" onClick={() => { go(0); setSent(false); }}>Send another enquiry</Button></div>
  );
  return (
    <form ref={form} onSubmit={submit} noValidate className="relative">
      <FormSteps names={["Your details", "Course"]} step={step} className="mb-6" />
      <div {...part(0, "grid gap-5 sm:grid-cols-2")}>
        <TextField id="enquiry-name" name="name" label="Full name" autoComplete="name" error={errors.name} />
        <TextField id="enquiry-phone" name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
        <div className="sm:col-span-2"><TextField id="enquiry-email" name="email" label="Email (optional)" type="email" autoComplete="email" error={errors.email} /></div>
      </div>
      <div {...part(1, "block")}><CourseChoice id="enquiry-course" chosen={course} error={errors.course} /></div>
      <Honeypot />
      <div className="mt-6 flex gap-3">
        {step > 0 && <Button type="button" variant="outline" size="lg" className="px-4 sm:px-6" disabled={pending} onClick={() => { setError(""); go(0); }}><ArrowLeft />Back</Button>}
        <Button type="submit" size="lg" disabled={pending} className="min-w-0 flex-1 px-4 sm:flex-none sm:px-8">{step === 0 ? <>Continue<ArrowRight /></> : <>{pending && <LoaderCircle className="animate-spin" />}{pending ? "Sending" : "Send enquiry"}</>}</Button>
      </div>
      <div role="alert">{error && <FieldError>{error}</FieldError>}</div>
      <p className="mt-4 text-sm text-muted-foreground">Prefer to talk? Call <a className="font-semibold text-primary underline underline-offset-4" href={telLink(site.phones[0]!)}>{site.phones[0]}</a>. We use your details only to contact you about courses.</p>
    </form>
  );
}

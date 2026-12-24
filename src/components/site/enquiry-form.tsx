"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendEnquiry } from "@/features/public-actions";
import { site, telLink } from "@/features/site";
import { CourseChoice } from "./course-choice";
import { FieldError, focusFirstError, Honeypot, TextField } from "./field";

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

export function EnquiryForm() {
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    start(async () => {
      setError(""); setErrors({});
      const result = await sendEnquiry(data).catch(() => ({ ok: false as const, error: "No connection. Check your internet and try again.", fieldErrors: undefined }));
      if (!result.ok) { setError(result.error); setErrors(result.fieldErrors ?? {}); focusFirstError(form.current!, result.fieldErrors); return; }
      const emailed = data.get("website") ? true : await emailCopy(data, result.data.phone);
      if (!result.data.saved && !emailed) { setError("Your enquiry could not be sent. Please try again, or call us."); return; }
      setSent(true);
    });
  };

  if (sent) return (
    <div role="status" className="py-10 text-center"><CircleCheck className="mx-auto size-12 text-success" aria-hidden="true" /><h3 className="mt-4 text-2xl">Enquiry sent</h3><p className="mt-2 text-muted-foreground">We will call you to talk about the course and the next batch.</p><Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another enquiry</Button></div>
  );
  return (
    <form ref={form} onSubmit={submit} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <TextField id="enquiry-name" name="name" label="Full name" autoComplete="name" error={errors.name} />
      <TextField id="enquiry-phone" name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
      <div className="sm:col-span-2"><TextField id="enquiry-email" name="email" label="Email (optional)" type="email" autoComplete="email" error={errors.email} /></div>
      <div className="sm:col-span-2"><CourseChoice id="enquiry-course" error={errors.course} /></div>
      <Honeypot />
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">{pending && <LoaderCircle className="animate-spin" />}{pending ? "Sending" : "Send enquiry"}</Button>
        <div role="alert">{error && <FieldError>{error}</FieldError>}</div>
        <p className="mt-4 text-sm text-muted-foreground">Prefer to talk? Call <a className="font-semibold text-primary underline underline-offset-4" href={telLink(site.phones[0]!)}>{site.phones[0]}</a>. We use your details only to contact you about courses.</p>
      </div>
    </form>
  );
}

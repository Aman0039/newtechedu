"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { BadgeCheck, CircleAlert, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Certificate } from "@/features/certificates";
import { site, telLink } from "@/features/site";
import type { CertificateFont } from "@/features/certificate-art";
import { CertificateDialog, loadCertificateFonts } from "./certificate-dialog";
import { TextField } from "./field";

type Result = { status: "verified"; certificate: Certificate } | { status: "not-found" | "invalid" | "limited" | "unavailable" };

const messages = {
  "not-found": ["No certificate has this number", "Check each digit against the printed certificate and try again."],
  limited: ["Too many checks", "Please wait a few minutes, then try again."],
  unavailable: ["We could not check right now", "This is a problem on our side and says nothing about the certificate. Please try again shortly."],
} as const;

export function CertificateCheck() {
  const input = useRef<HTMLFormElement>(null);
  const view = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [fonts, setFonts] = useState<CertificateFont[]>([]);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const number = String(new FormData(event.currentTarget).get("number") ?? "").replace(/\s/g, "");
    setResult(null);
    if (!/^\d{4,12}$/.test(number)) { setError("Enter the certificate number using digits only, such as 12345."); input.current?.querySelector("input")?.focus(); return; }
    setError("");
    start(async () => {
      try {
        const response = await fetch("/api/certificate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number }) });
        const next = (await response.json()) as Result;
        if (next.status === "verified") { setFonts(await loadCertificateFonts()); setOpen(true); }
        setResult(next);
      } catch { setResult({ status: "unavailable" }); }
    });
  };
  const problem = result && result.status !== "verified" && result.status !== "invalid" ? messages[result.status] : null;
  return (
    <>
      <form ref={input} onSubmit={submit} noValidate className="mt-8 max-w-xl"><TextField id="certificate-number" name="number" label="Certificate number" inputMode="numeric" autoComplete="off" maxLength={16} error={error} className="h-16 font-display text-2xl font-bold tabular-nums tracking-wide md:text-2xl" /><Button type="submit" size="lg" disabled={pending} className="mt-4 w-full sm:w-auto">{pending && <LoaderCircle className="animate-spin" />}{pending ? "Checking" : "Verify"}</Button></form>
      <div role="status" className="mt-8 max-w-xl">
        {result?.status === "verified" && <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-success bg-card p-5"><p className="flex items-center gap-2.5 font-display text-xl font-bold text-success"><BadgeCheck className="size-7" aria-hidden="true" />Number {result.certificate.number} is genuine</p><Button ref={view} type="button" variant="outline" onClick={() => setOpen(true)}>View certificate</Button></div>}
        {problem && <div className="rounded-xl border-2 border-stone-400 bg-card p-6"><p className="flex items-center gap-2.5 font-display text-2xl font-bold"><CircleAlert className="size-7 text-notice" aria-hidden="true" />{problem[0]}</p><p className="mt-2 text-lg text-muted-foreground">{problem[1]} You can also call <a className="font-semibold text-primary underline underline-offset-4" href={telLink(site.phones[0]!)}>{site.phones[0]}</a>.</p></div>}
      </div>
      {result?.status === "verified" && <CertificateDialog certificate={result.certificate} fonts={fonts} open={open} onOpenChange={setOpen} onClosed={() => view.current?.focus()} />}
    </>
  );
}

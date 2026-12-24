"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Certificate } from "@/features/certificates";
import { site, telLink } from "@/features/site";
import type { CertificateFont } from "@/features/certificate-art";
import { CertificateDialog, loadCertificateFonts } from "./certificate-dialog";
import { CertificateSample } from "./certificate-sample";
import { Field } from "./field";
import { PageHeader } from "./page-header";

const loadMark = () => import("@/components/bits/StatusMark");
const StatusMark = dynamic(loadMark, { ssr: false, loading: () => <LoaderCircle className="size-10 animate-spin text-primary" /> });
const digitsOnly = "Enter the certificate number using digits only, such as 12345.";

type Result = { status: "verified"; certificate: Certificate } | { status: "not-found" | "invalid" | "limited" | "unavailable" };

const messages = {
  "not-found": ["No certificate has this number", "Check each digit against the printed certificate and try again."],
  limited: ["Too many checks", "Please wait a few minutes, then try again."],
  unavailable: ["We could not check right now", "This is a problem on our side and says nothing about the certificate. Please try again shortly."],
} as const;

async function check(number: string): Promise<Result> {
  try {
    const response = await fetch("/api/certificate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number }) });
    return (await response.json()) as Result;
  } catch { return { status: "unavailable" }; }
}
/** Long enough for the scan line to cross the sample once. The real check usually takes longer. */
const onePass = () => new Promise((done) => setTimeout(done, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1000));

/** The first screen of the page: the form, its answer and the sample all share one state. */
export function CertificateCheck() {
  const form = useRef<HTMLFormElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [fonts, setFonts] = useState<CertificateFont[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [sent, setSent] = useState("");
  // The moving parts are fetched when the visitor reaches the form, so they are there when the check starts.
  const [reached, setReached] = useState(false);
  // On a phone the answer can be below the screen. "nearest" moves the page only when it is.
  useEffect(() => { if (pending || result) answer.current?.scrollIntoView({ block: "nearest" }); }, [pending, result]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const field = form.current?.querySelector("input");
    const number = (field?.value ?? "").replace(/\s/g, "");
    setResult(null);
    if (!/^\d{4,12}$/.test(number)) { setError(digitsOnly); field?.focus(); return; }
    setError(""); setSent(number); setPending(true);
    // Puts the phone's keyboard away, because it would cover the answer.
    if (window.matchMedia("(pointer: coarse)").matches) field?.blur();
    const pass = onePass();
    const next = await check(number);
    if (next.status === "verified") setFonts(await loadCertificateFonts());
    await pass;
    setPending(false); setResult(next); setOpen(next.status === "verified");
    if (next.status === "invalid") setError(digitsOnly);
  };
  const verified = result?.status === "verified" ? result.certificate : null;
  const problem = result && result.status !== "verified" && result.status !== "invalid" ? messages[result.status] : null;
  const mark = pending ? "running" : verified ? "done" : result?.status === "not-found" ? "failed" : null;
  return (
    <div className="lg:[&>header>div]:items-start">
      <PageHeader title="Verify a certificate" visual={<CertificateSample checking={pending} scan={reached} />}>
        <p>Enter the number printed on a New Tech certificate to check that it is genuine. You can then see it and download a digital copy.</p>
        <div className="mt-7 rounded-2xl bg-card p-5 text-base text-foreground sm:p-6">
          <form ref={form} onSubmit={submit} onFocus={() => { setReached(true); void loadMark(); }} noValidate>
            <Field id="certificate-number" label="Certificate number" error={error}>{(aria) => (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input {...aria} name="number" inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={16} className="h-16 font-display text-2xl font-bold tabular-nums tracking-wide md:text-2xl" />
                <Button type="submit" size="lg" aria-disabled={pending} className="sm:h-16 sm:min-w-32">{pending ? "Checking" : "Verify"}</Button>
              </div>
            )}</Field>
          </form>
          <div ref={answer} role="status" className="scroll-mb-5 scroll-mt-24">
            {(mark || problem) && <div className="mt-5 flex min-h-16 flex-wrap items-center gap-x-4 gap-y-3 border-t pt-5">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center self-start">{mark ? <StatusMark status={mark} size={44} color="var(--primary)" doneColor="var(--success)" errorColor="var(--notice)" /> : <CircleAlert className="size-10 text-notice" />}</span>
              <div className="min-w-0 flex-1">
                {pending && <p className="text-lg font-semibold">Checking number {sent} in our records</p>}
                {verified && <p className="font-display text-xl font-bold leading-tight text-success">Number {verified.number} is genuine</p>}
                {problem && <><p className="font-display text-xl font-bold leading-tight">{problem[0]}</p><p className="mt-1.5 text-muted-foreground">{problem[1]} You can also call <a className="whitespace-nowrap font-semibold text-primary underline underline-offset-4" href={telLink(site.phones[0]!)}>{site.phones[0]}</a>.</p></>}
              </div>
              {verified && <Button ref={view} type="button" variant="outline" className="max-sm:w-full" onClick={() => setOpen(true)}>View certificate</Button>}
            </div>}
          </div>
        </div>
      </PageHeader>
      {verified && <CertificateDialog certificate={verified} fonts={fonts} open={open} onOpenChange={setOpen} onClosed={() => view.current?.focus()} />}
    </div>
  );
}

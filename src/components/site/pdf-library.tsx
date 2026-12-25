"use client";

import { Suspense, useRef, useState, useTransition, type ReactNode } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Download, LoaderCircle } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { CourseOption } from "@/features/courses";
import { requestPdfAgain } from "@/features/public-actions";
import { historySettled } from "@/lib/back-closes";
import { cn, formatBytes } from "@/lib/utils";
import { DrawnMark } from "./drawn-mark";
import { FieldError } from "./field";
import { GUIDE_ID, GuideCover } from "./guide-cover";
import { GuidePages } from "./guide-pages";
import { onDark, PageHeader } from "./page-header";
import { PdfForm } from "./pdf-form";

export interface PdfItem { id: string; title: string; description: string; contents?: string[]; pages: number; bytes: number }
const OFFLINE = { ok: false as const, error: "No connection. Check your internet and try again." };
const size = (item: PdfItem) => `${item.pages > 0 ? `${item.pages} pages, ` : ""}${formatBytes(item.bytes)}`;
const intro = <p>Written in simple English for beginners. Tell us where to reach you, and the download starts straight away.</p>;

/** Reads the address bar, so it waits for the browser. It takes the place of the short text and fits in its space, so nothing moves. */
function Intro() {
  return useSearchParams().has("expired") ? <p role="status" className="rounded-lg bg-amber-100 p-3 text-base font-semibold leading-snug text-amber-950">That download link has expired. Choose the PDF again to get a new one.</p> : intro;
}

/** The first PDF fills the dark top, the others are cards. "children" comes last on the page. */
export function PdfLibrary({ items, courses, featured, children }: { items: PdfItem[]; courses: CourseOption[]; featured?: PdfItem; children?: ReactNode }) {
  const [open, setOpen] = useState<PdfItem | null>(null);
  const [done, setDone] = useState<{ id: string; url: string } | null>(null);
  const [error, setError] = useState<{ id: string; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const asked = useRef<HTMLElement>(null);

  const deliver = (item: PdfItem, url: string) => { setOpen(null); setDone({ id: item.id, url }); void historySettled().then(() => window.location.assign(url)); };
  // The buttons use aria-disabled, not disabled: a disabled button loses the keyboard, and the form gives it back to "from" when it closes.
  const ask = (item: PdfItem, from: HTMLElement) => {
    if (pending) return;
    asked.current = from;
    setBusy(item.id); setDone(null); setError(null);
    start(async () => {
      const result = await requestPdfAgain(item.id).catch(() => OFFLINE);
      setBusy(null);
      if (result.ok) deliver(item, result.data.url);
      else if (result.error === "form-needed") setOpen(item);
      else setError({ id: item.id, text: result.error });
    });
  };
  const icon = (item: PdfItem) => (busy === item.id ? <LoaderCircle className="animate-spin" /> : <Download />);
  const result = (item: PdfItem, className?: string) => (
    <>
      <div role="status">{done?.id === item.id && <p className={cn("mt-5 flex items-start gap-3 rounded-lg bg-emerald-50 p-4 text-base leading-snug text-emerald-950", className)}><DrawnMark /><span><strong>{item.title}</strong> is downloading. If nothing happens, <a className="font-semibold underline underline-offset-4" href={done.url}>download it here</a>. The link works for 10 minutes.</span></p>}</div>
      <div role="alert">{error?.id === item.id && <div className={cn("mt-5 rounded-lg bg-white px-4 pb-3 pt-1.5 text-base text-foreground", className)}><FieldError>{error.text}</FieldError></div>}</div>
    </>
  );
  const others = items.filter((item) => item.id !== featured?.id);
  const isGuide = open?.id === GUIDE_ID;
  return (
    <>
      <PageHeader title="Free PDFs to study at home" calm={!featured} visual={featured && (featured.id === GUIDE_ID ? <GuidePages /> : <GuideCover title={featured.title} className="sm:w-72" />)}>
        <div className="min-h-[4.5rem]">{done ? intro : <Suspense fallback={intro}><Intro /></Suspense>}</div>
        {featured ? (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3"><Button size="lg" className={cn(onDark.primary, "aria-disabled:opacity-60 max-sm:w-full")} aria-label={`Get the free PDF: ${featured.title}`} aria-disabled={pending} onClick={(event) => ask(featured, event.currentTarget)}>{icon(featured)}Get the free PDF</Button><span className="text-lg">{size(featured)}</span></div>
            {result(featured)}
            {!!featured.contents?.length && <><p className="mt-7 text-lg">Inside the {featured.title}:</p><ul className="mt-2.5 grid gap-x-6 gap-y-1.5 text-lg text-white sm:grid-cols-2">{featured.contents.map((line) => <li key={line} className="flex items-baseline gap-2.5 leading-snug"><span aria-hidden="true" className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-signal" />{line}</li>)}</ul></>}
          </>
        ) : !items.length && <p className="mt-4 text-white">New PDFs are on the way. Please check again soon.</p>}
      </PageHeader>
      {others.length > 0 && (
        <section className="shell pt-14 lg:pt-20">
          <h2 className="text-3xl sm:text-4xl">{featured ? "More free PDFs" : "Choose a PDF"}</h2>
          <Reveal className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((item) => (
              <article key={item.id} className="flex flex-col overflow-hidden rounded-xl border bg-card">
                <div aria-hidden="true" className="h-44 overflow-hidden bg-ink pt-6"><GuideCover title={item.title} className="w-44 sm:w-48" /></div>
                <div className="flex flex-1 flex-col p-5"><h3 className="text-xl [overflow-wrap:anywhere]">{item.title}</h3><p className="mt-2 text-muted-foreground">{item.description}</p>
                  {!!item.contents?.length && <ul className="mt-3 grid gap-1">{item.contents.map((line) => <li key={line} className="flex items-baseline gap-2.5"><span aria-hidden="true" className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-primary" />{line}</li>)}</ul>}
                  <p className="mt-3 text-sm text-muted-foreground">{size(item)}</p>
                  <div className="mt-auto pt-5"><Button className="w-full aria-disabled:opacity-60" aria-label={`Get PDF: ${item.title}`} aria-disabled={pending} onClick={(event) => ask(item, event.currentTarget)}>{icon(item)}Get PDF</Button>{result(item, "mt-4 bg-emerald-50 px-3.5")}</div></div>
              </article>
            ))}
          </Reveal>
        </section>
      )}
      {children}
      <Dialog open={!!open} onOpenChange={(value) => { if (!value && !sending) setOpen(null); }}>
        <DialogContent onCloseAutoFocus={(event) => { event.preventDefault(); asked.current?.focus(); }} className="max-h-[94dvh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl lg:max-w-4xl lg:grid-cols-[19rem_1fr]">
          <div className="hidden place-items-center bg-ink p-8 lg:grid">{open && (isGuide ? <Image src="/images/guide/1.webp" alt="" width={640} height={905} unoptimized className="-rotate-3 rounded-lg shadow-2xl shadow-black ring-1 ring-white/20" /> : <GuideCover title={open.title} />)}</div>
          <div className="max-h-[94dvh] overflow-y-auto">{open && <PdfForm courses={courses} id={open.id} title={open.title} onBusy={setSending} onReady={(url) => deliver(open, url)} />}</div>
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";

import { Suspense, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Download, LoaderCircle } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { requestPdfAgain } from "@/features/public-actions";
import { formatBytes } from "@/lib/utils";
import { GuideCover } from "./guide-cover";
import { FieldError } from "./field";
import { PdfForm } from "./pdf-form";

interface Item { id: string; title: string; description: string; contents?: string[]; pages: number; bytes: number }
const OFFLINE = { ok: false as const, error: "No connection. Check your internet and try again." };

/** Reads the address bar, so it waits for the browser. Keeping it apart lets the rest of the page arrive ready. */
function ExpiredNote() {
  return useSearchParams().has("expired") && <p role="status" className="mb-6 rounded-lg bg-amber-100 p-4 font-semibold text-amber-950">That download link has expired. Choose the PDF again to get a new one.</p>;
}

export function PdfLibrary({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<Item | null>(null);
  const [done, setDone] = useState<{ title: string; url: string } | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const deliver = (item: Item, url: string) => { setOpen(null); setDone({ title: item.title, url }); window.location.assign(url); };
  const ask = (item: Item) => {
    setBusy(item.id); setDone(null); setError("");
    start(async () => {
      const result = await requestPdfAgain(item.id).catch(() => OFFLINE);
      setBusy(null);
      if (result.ok) deliver(item, result.data.url);
      else if (result.error === "form-needed") setOpen(item);
      else setError(result.error);
    });
  };
  return (
    <div className="shell pb-24">
      {!done && <Suspense><ExpiredNote /></Suspense>}
      <div role="status">{done && <p className="mb-6 flex items-start gap-3 rounded-lg bg-emerald-50 p-4 text-emerald-950"><CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" /><span><strong>{done.title}</strong> is downloading. If nothing happens, <a className="font-semibold underline underline-offset-4" href={done.url}>download it here</a>. The link works for 10 minutes.</span></p>}</div>
      {error && !open && <div role="alert" className="mb-6"><FieldError>{error}</FieldError></div>}
      {!items.length && <p className="text-lg text-muted-foreground">New PDFs are on the way. Please check again soon.</p>}
      {items.filter((item) => item.contents?.length).map((item) => (
        <article key={item.id} className="mb-8 grid items-center gap-8 overflow-hidden rounded-xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-[auto_1fr] lg:gap-14 lg:p-14">
          <GuideCover />
          <div><h2 className="text-3xl sm:text-4xl">{item.title}</h2><p className="mt-3 max-w-xl text-lg text-stone-300">{item.description}</p>
            <ul className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">{item.contents!.map((line) => <li key={line} className="flex items-center gap-2.5"><span aria-hidden="true" className="size-2 rounded-full bg-signal" />{line}</li>)}</ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3"><Button size="lg" className="bg-signal text-ink hover:bg-cyan-200" disabled={pending} onClick={() => ask(item)} aria-label={`Get the free PDF: ${item.title}`}>{busy === item.id ? <LoaderCircle className="animate-spin" /> : <Download />}Get the free PDF</Button><span className="text-stone-300">{item.pages > 0 && `${item.pages} pages, `}{formatBytes(item.bytes)}</span></div></div>
        </article>
      ))}
      <Reveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.filter((item) => !item.contents?.length).map((item) => (
          <article key={item.id} className="flex flex-col overflow-hidden rounded-xl border bg-card">
            <div aria-hidden="true" className="relative flex h-44 flex-col justify-between bg-ink p-5 text-white"><span className="text-sm font-semibold text-stone-300">New Tech</span><span className="max-w-[14rem] font-display text-2xl font-bold leading-tight">{item.title}</span>
              <svg viewBox="0 0 120 46" className="absolute right-5 top-5 w-20" fill="none"><path d="M6 38C40 38 34 8 66 8s26 22 48 14" stroke="#22d3ee" strokeWidth="2.5" /><circle cx="6" cy="38" r="5" fill="#22d3ee" /><circle cx="114" cy="22" r="5" fill="#fff" /></svg></div>
            <div className="flex flex-1 flex-col p-5"><h2 className="text-xl">{item.title}</h2><p className="mt-2 text-muted-foreground">{item.description}</p><p className="mt-3 text-sm text-muted-foreground">{item.pages > 0 && `${item.pages} pages, `}{formatBytes(item.bytes)}</p>
              <div className="mt-auto pt-5"><Button className="w-full" disabled={pending} onClick={() => ask(item)} aria-label={`Get PDF: ${item.title}`}>{busy === item.id ? <LoaderCircle className="animate-spin" /> : <Download />}Get PDF</Button></div></div>
          </article>
        ))}
      </Reveal>
      <Dialog open={!!open} onOpenChange={(value) => { if (!value && !sending) setOpen(null); }}>
        <DialogContent className="max-h-[94dvh] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl lg:max-w-4xl lg:grid-cols-[19rem_1fr]">
          <div className="hidden place-items-center bg-ink p-8 lg:grid">{open?.contents?.length ? <GuideCover /> : <p className="font-display text-3xl font-bold leading-tight text-white">{open?.title}</p>}</div>
          <div className="max-h-[94dvh] overflow-y-auto">{open && <PdfForm id={open.id} title={open.title} onBusy={setSending} onReady={(url) => deliver(open, url)} />}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

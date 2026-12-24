"use client";

import { createContext, useContext, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SCORE_BANDS, bandOf } from "@/features/analytics";
import { drill, stageOf, tally, type Activity, type DrillFilter, type Person } from "@/features/drill";
import { getTopic } from "@/features/topics";
import { formatDateTime } from "@/lib/utils";

const Open = createContext<(filter: DrillFilter) => void>(() => {});
export const useDrill = () => useContext(Open);
const MOST = 40;
const topicName = (slug: string) => getTopic(slug)?.title ?? slug;

/** A part of a chart that opens its details. */
export function DrillButton({ filter, className, style, label, children }: { filter: DrillFilter; className?: string; style?: CSSProperties; label?: string; children?: ReactNode }) {
  const open = useDrill();
  return <button type="button" aria-haspopup="dialog" aria-label={label} onClick={() => open(filter)} className={className} style={style}>{children}</button>;
}

function Bars({ title, rows, colour }: { title: string; rows: { name: string; count: number }[]; colour: string }) {
  if (rows.filter((row) => row.count).length < 2) return null; // One bar says nothing the numbers above do not.
  const most = Math.max(1, ...rows.map((row) => row.count));
  return <section><h3 className="text-lg">{title}</h3><ul className="mt-2 grid gap-2">{rows.map((row) => <li key={row.name} className="grid grid-cols-[minmax(0,10rem)_1fr_2rem] items-center gap-3"><span className="leading-snug [overflow-wrap:anywhere]">{row.name}</span><span aria-hidden="true"><span className="block h-2.5 min-w-0.5 rounded-r-[4px]" style={{ width: `${(row.count / most) * 100}%`, background: colour }} /></span><strong className="text-right tabular-nums">{row.count}</strong></li>)}</ul></section>;
}

function Details({ filter, events, people, pdfTitle }: { filter: DrillFilter; events: Activity[]; people: Person[]; pdfTitle: (id: string) => string }) {
  const found = drill(filter, events, people, pdfTitle);
  const { tests, average } = found;
  const mixed = !!filter.day || !!filter.slot;
  const figures = [
    ...(mixed || filter.type === "pdf" ? [{ name: "PDF requests", value: found.pdfs }] : []),
    ...(mixed || filter.type === "enquiry" ? [{ name: "Enquiries", value: found.enquiries }] : []),
    ...(filter.course || filter.status ? [{ name: found.people.length === 1 ? "Contact" : "Contacts", value: found.people.length }] : []),
    ...(mixed || filter.type === "test" ? [{ name: "Tests completed", value: tests.length }] : []),
    ...(filter.type === "test" && average !== null ? [{ name: "Average score", value: `${average}%` }] : []),
  ];
  const pdfs = found.events.filter((event) => event.type === "pdf");
  const nothing = !found.events.length && !found.people.length;
  return (
    <div className="grid gap-6">
      <dl className="flex flex-wrap gap-3">{figures.map((figure) => <div key={figure.name} className="flex min-w-28 flex-1 flex-col-reverse rounded-xl bg-secondary px-4 py-3"><dt className="text-sm text-muted-foreground">{figure.name}</dt><dd className="font-display text-3xl font-bold leading-tight">{figure.value}</dd></div>)}</dl>
      {nothing && <p className="rounded-xl border border-dashed px-5 py-8 text-center text-muted-foreground">Nothing was recorded here in this period.</p>}
      {tests.length > 0 && !filter.subject && <Bars title="Tests by topic" colour="var(--series-test)" rows={tally(tests, (test) => topicName(test.subject))} />}
      {tests.length > 0 && filter.type === "test" && filter.band === undefined && <Bars title="Tests by score" colour="var(--series-test)" rows={SCORE_BANDS.map((name, band) => ({ name: `${name}%`, count: tests.filter((test) => bandOf(test) === band).length }))} />}
      {pdfs.length > 0 && !filter.subject && <Bars title="By PDF" colour="var(--series-pdf)" rows={tally(pdfs, (event) => pdfTitle(event.subject))} />}
      {found.people.length > 0 && !filter.course && <Bars title="Courses they chose" colour="var(--chart)" rows={tally(found.people, (person) => person.course)} />}
      {found.people.length > 0 && <section><h3 className="text-lg">People</h3>
        <ul className="mt-1 divide-y">{found.people.slice(0, MOST).map((person) => { const stage = stageOf(person.status); return (
          <li key={person.id} className="flex items-center gap-4 py-3">
            <span className="min-w-0 flex-1"><strong className="block [overflow-wrap:anywhere]">{person.name}</strong><span className="block leading-snug text-muted-foreground">{person.kind === "pdf" ? `Asked for ${person.resourceTitle}` : "Admission enquiry"}, course: {person.course}</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground"><time dateTime={person.createdAt}>{formatDateTime(person.createdAt)}</time><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 rounded-full" style={{ background: stage.colour }} />{stage.name}</span></span></span>
            <Button asChild variant="outline" size="icon" className="size-11 shrink-0 rounded-full"><a href={`tel:${person.phone}`} aria-label={`Call ${person.name}`}><Phone /></a></Button>
          </li>); })}</ul>
        {found.people.length > MOST && <p className="pt-2 text-muted-foreground">The newest {MOST} of {found.people.length} are shown.</p>}
        <Link href={`/admin/leads${filter.status ? `?status=${filter.status}` : ""}`} className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">Open Contacts<ArrowRight className="size-4" aria-hidden="true" /></Link></section>}
      {found.unnamed > 0 && <p className="text-muted-foreground">{found.unnamed} PDF {found.unnamed === 1 ? "request has" : "requests have"} no name here. The visitor had already filled in the form that week, or the contact was deleted.</p>}
      {tests.length > 0 && <section><h3 className="text-lg">Tests, newest first</h3>
        <table className="mt-1 w-full text-left"><thead className="text-sm text-muted-foreground"><tr><th className="py-2 font-semibold">Topic</th><th className="py-2 font-semibold">When</th><th className="py-2 text-right font-semibold">Score</th></tr></thead><tbody>{tests.slice(0, MOST).map((test, index) => <tr key={index} className="border-t"><td className="py-2 pr-3">{topicName(test.subject)}</td><td className="py-2 pr-3 text-muted-foreground">{formatDateTime(new Date(test.at).toISOString())}</td><td className="whitespace-nowrap py-2 text-right font-semibold tabular-nums">{test.score} of {test.total}</td></tr>)}</tbody></table>
        <p className="pt-2 text-sm text-muted-foreground">{tests.length > MOST && `The newest ${MOST} of ${tests.length} are shown. `}Tests are recorded without names.</p></section>}
    </div>
  );
}

/** Holds the period's activity and shows the details of whatever part of a chart was chosen. */
export function DrillDown({ events, people, pdfs, period, children }: { events: Activity[]; people: Person[]; /** Titles by id */ pdfs: Record<string, string>; period: string; children: ReactNode }) {
  const [filter, setFilter] = useState<DrillFilter | null>(null);
  const [open, setOpen] = useState(false);
  const opener = useRef<Element | null>(null);
  const show = (next: DrillFilter) => { opener.current = document.activeElement; setFilter(next); setOpen(true); };
  return (
    <Open value={show}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent onCloseAutoFocus={(event) => { event.preventDefault(); if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true }); }} className="flex max-h-[88dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-2xl">
          {filter && <><div className="border-b p-5 pr-16 sm:px-8 sm:pt-7"><DialogTitle className="font-display text-2xl leading-tight sm:text-3xl">{filter.title}</DialogTitle><DialogDescription className="mt-1 text-base">{filter.day ? "Everything recorded on this day" : period}</DialogDescription></div>
            <div tabIndex={0} role="group" aria-label="Details" className="min-h-0 overflow-y-auto overscroll-contain p-5 focus-visible:-outline-offset-4 sm:px-8 sm:py-6"><Details filter={filter} events={events} people={people} pdfTitle={(id) => pdfs[id] ?? "Deleted PDF"} /></div></>}
        </DialogContent>
      </Dialog>
    </Open>
  );
}

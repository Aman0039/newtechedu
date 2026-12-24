"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Report } from "@/features/analytics";
import { niceMax, smoothLine } from "@/lib/chart";
import { cn } from "@/lib/utils";
import { useDrill } from "./drill";

type Day = Report["daily"][number];
const parts = [
  { key: "pdf", label: "PDF requests", colour: "var(--series-pdf)" }, { key: "enquiry", label: "Enquiries", colour: "var(--series-enquiry)" }, { key: "test", label: "Tests completed", colour: "var(--series-test)" },
] as const;
const views = [{ key: "all", label: "All activity", colour: "var(--primary)" }, ...parts] as const;
const valueOf = (entry: Day, key: (typeof views)[number]["key"]) => (key === "all" ? entry.pdf + entry.enquiry + entry.test : entry[key]);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const format = (options: Intl.DateTimeFormatOptions) => { const names = new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }); return (value: string) => names.format(new Date(`${value}T00:00:00Z`)); };
const day = format({ day: "numeric", month: "short" }), longDay = format({ weekday: "long", day: "numeric", month: "short" });

/** Activity day by day against the period before it. The buttons choose what is counted; choosing a day opens its details. */
export function TrendChart({ daily, before }: { daily: Day[]; before: Day[] }) {
  const open = useDrill();
  const [view, setView] = useState<(typeof views)[number]>(views[0]);
  const [active, setActive] = useState<number | null>(null);
  const values = daily.map((entry) => valueOf(entry, view.key)), earlier = before.map((entry) => valueOf(entry, view.key));
  const total = sum(values), totalBefore = sum(earlier);
  const max = niceMax(Math.max(...values, ...earlier));
  const last = daily.length - 1, left = (index: number) => `${(index / last) * 100}%`, top = (value: number) => `${100 - (value / max) * 100}%`;
  const entry = active === null ? null : daily[active];
  const line = smoothLine(values, max);

  const point = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); setActive(Math.min(last, Math.max(0, Math.round(((event.clientX - box.left) / box.width) * last)))); };
  const details = () => { if (entry) open({ title: longDay(entry.day), day: entry.day }); };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Enter" && entry) { event.preventDefault(); details(); return; }
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((now) => Math.min(last, Math.max(0, now === null ? (step > 0 ? 0 : last) : now + step)));
  };
  return (
    <>
      <div role="group" aria-label="Choose what to show" className="mt-4 flex flex-wrap gap-2">
        {views.map((item) => (
          <button key={item.key} type="button" aria-pressed={view.key === item.key} onClick={() => setView(item)} className="flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-input hover:text-foreground aria-pressed:border-transparent aria-pressed:bg-secondary aria-pressed:text-foreground">
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: item.colour }} />{item.label}
          </button>
        ))}
      </div>
      <p aria-hidden="true" className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground"><span className="flex items-center gap-2"><span className="h-[3px] w-4 rounded-full" style={{ background: view.colour }} />This period <strong className="text-foreground">{total}</strong></span><span className="flex items-center gap-2"><span className="h-[3px] w-4 rounded-full bg-input" />The {daily.length} days before <strong className="text-foreground">{totalBefore}</strong></span></p>
      <div className="mt-5 grid flex-1 grid-cols-[auto_1fr] grid-rows-[1fr_auto] gap-x-3">
        <div aria-hidden="true" className="flex min-h-60 flex-col justify-between text-right text-sm tabular-nums text-muted-foreground">{[max, max / 2, 0].map((tick, index) => <span key={index} className={cn("leading-none", index === 0 && "-translate-y-1/2", index === 2 && "translate-y-1/2")}>{tick}</span>)}</div>
        <div role="group" tabIndex={0} aria-label={`${view.label}: ${total} in ${daily.length} days, ${totalBefore} in the ${daily.length} days before. Use the left and right arrow keys to read each day, and Enter for its details.`} onClick={details} onKeyDown={onKey} onBlur={() => setActive(null)} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setActive(null)} className="relative min-h-60 cursor-pointer touch-pan-y">
          {[0, 50, 100].map((at) => <span key={at} aria-hidden="true" className="absolute inset-x-0 h-px bg-border" style={{ top: `${at}%` }} />)}
          <svg key={view.key} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="chart-wipe absolute inset-0 size-full overflow-visible">
            <defs><linearGradient id="trend-wash" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={view.colour} stopOpacity="0.22" /><stop offset="1" stopColor={view.colour} stopOpacity="0" /></linearGradient></defs>
            <path d={`${line}L100 100L0 100Z`} fill="url(#trend-wash)" />
            {totalBefore > 0 && <path d={smoothLine(earlier, max)} fill="none" stroke="var(--input)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
            <path d={line} fill="none" stroke={view.colour} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {entry && active !== null && <>
            <span aria-hidden="true" className="absolute inset-y-0 w-px bg-input" style={{ left: left(active) }} />
            <span aria-hidden="true" className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card" style={{ left: left(active), top: top(values[active]!), background: view.colour }} />
            <div role="status" className="pointer-events-none absolute -top-2 z-10 min-w-44 whitespace-nowrap rounded-xl border bg-popover px-4 py-3 text-popover-foreground shadow-lg" style={active < daily.length / 2 ? { left: `calc(${left(active)} + 14px)` } : { right: `calc(${100 - (active / last) * 100}% + 14px)` }}>
              <span className="block text-sm text-muted-foreground">{longDay(entry.day)}</span>
              {parts.map(({ key, label, colour }) => <span key={key} className="mt-1 flex items-center gap-2"><span aria-hidden="true" className="h-[3px] w-3 rounded-full" style={{ background: colour }} /><strong className="tabular-nums">{entry[key]}</strong><span className="text-sm text-muted-foreground">{label}</span></span>)}
              <span className="mt-2 block border-t pt-2 text-sm text-muted-foreground">{view.label} on {day(before[active]!.day)}: <strong className="text-foreground">{earlier[active]}</strong></span>
            </div>
          </>}
          {total === 0 && !entry && <p className="absolute inset-0 grid place-items-center text-center text-muted-foreground"><span className="bg-card px-3">Nothing recorded in this period yet.</span></p>}
        </div>
        <span /><div aria-hidden="true" className="mt-2.5 flex justify-between text-sm text-muted-foreground">{[0, 0.25, 0.5, 0.75, 1].map((part) => <span key={part} className={cn(part % 0.5 && "max-sm:hidden")}>{day(daily[Math.round(part * last)]!.day)}</span>)}</div>
      </div>
      <details className="mt-3"><summary className="w-fit py-2 font-semibold text-primary">Show as a table</summary><div tabIndex={0} role="group" aria-label="Activity table" className="mt-2 max-h-72 overflow-auto"><table className="w-full text-left"><thead className="sticky top-0 bg-card"><tr><th className="py-2 pr-4">Day</th>{parts.map((item) => <th key={item.key} className="py-2 pr-4 text-right">{item.label}</th>)}</tr></thead><tbody className="tabular-nums">{[...daily].reverse().map((item) => <tr key={item.day} className="border-t"><td className="py-1.5 pr-4">{day(item.day)}</td>{parts.map(({ key }) => <td key={key} className="py-1.5 pr-4 text-right">{item[key]}</td>)}</tr>)}</tbody></table></div></details>
    </>
  );
}

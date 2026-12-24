"use client";

import { useState, type KeyboardEvent } from "react";
import type { Report } from "@/features/analytics";
import { cn } from "@/lib/utils";

const metrics = [{ key: "pdf", label: "PDF requests", unit: ["PDF request", "PDF requests"] }, { key: "test", label: "Tests completed", unit: ["test", "tests"] }, { key: "enquiry", label: "Enquiries", unit: ["enquiry", "enquiries"] }] as const;
const dayFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const day = (value: string) => dayFormat.format(new Date(`${value}T00:00:00Z`));

function niceMax(value: number) {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 10].map((step) => step * power).find((step) => step >= value && step % 4 === 0) ?? Math.ceil(value / 4) * 4;
}

export function ActivityChart({ daily }: { daily: Report["daily"] }) {
  const [metric, setMetric] = useState<(typeof metrics)[number]>(metrics[0]);
  const [active, setActive] = useState<number | null>(null);
  const values = daily.map((entry) => entry[metric.key]);
  const total = values.reduce((sum, value) => sum + value, 0);
  const max = niceMax(Math.max(...values));
  const ticks = [max, max / 2, 0];
  const labels = [0, Math.floor((daily.length - 1) / 2), daily.length - 1];
  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((current) => Math.min(daily.length - 1, Math.max(0, (current ?? (step > 0 ? -1 : daily.length)) + step)));
  };
  const shown = active === null ? null : daily[active];
  return (
    <section aria-labelledby="activity-title" className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><h2 id="activity-title" className="text-xl">{metric.label} per day</h2>
        <div role="group" aria-label="Choose what to show" className="flex flex-wrap gap-1 rounded-lg bg-secondary p-1">{metrics.map((item) => <button key={item.key} type="button" aria-pressed={metric.key === item.key} onClick={() => setMetric(item)} className="min-h-9 rounded-md px-3 text-sm font-semibold text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs">{item.label}</button>)}</div></div>
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-x-3">
        <div aria-hidden="true" className="flex h-56 flex-col justify-between text-right text-sm tabular-nums text-muted-foreground">{ticks.map((tick, index) => <span key={index} className={cn("leading-none", index === 0 && "-translate-y-1/2", index === 2 && "translate-y-1/2")}>{tick}</span>)}</div>
        <div role="group" tabIndex={0} aria-label={`${metric.label}: ${total} in ${daily.length} days. Use the left and right arrow keys to read each day.`} onKeyDown={onKey} onBlur={() => setActive(null)} onPointerLeave={() => setActive(null)} className="relative h-56">
          {[0, 50, 100].map((top) => <div key={top} aria-hidden="true" className="absolute inset-x-0 h-px bg-border" style={{ top: `${top}%` }} />)}
          <div className="absolute inset-0 flex">{daily.map((entry, index) => (
            <div key={entry.day} onPointerMove={() => setActive(index)} onPointerDown={() => setActive(index)} className={cn("flex h-full flex-1 items-end justify-center px-px", active === index && "bg-secondary")}><div className="w-full max-w-6 rounded-t-[4px] bg-chart" style={{ height: `${(values[index]! / max) * 100}%` }} /></div>
          ))}</div>
          {shown && active !== null && <div role="status" className="pointer-events-none absolute -top-3 z-10 whitespace-nowrap rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-md" style={active < daily.length / 2 ? { left: `calc(${((active + 1) / daily.length) * 100}% + 6px)` } : { right: `calc(${((daily.length - active) / daily.length) * 100}% + 6px)` }}><strong>{shown[metric.key]}</strong> {metric.unit[shown[metric.key] === 1 ? 0 : 1]}<span className="block text-sm text-muted-foreground">{day(shown.day)}</span></div>}
          {total === 0 && <p className="absolute inset-0 grid place-items-center text-muted-foreground">Nothing recorded in this period yet.</p>}
        </div>
        <span /><div aria-hidden="true" className="mt-2 flex justify-between text-sm text-muted-foreground">{labels.map((index) => <span key={index}>{day(daily[index]!.day)}</span>)}</div>
      </div>
      <details className="mt-4"><summary className="py-2 font-semibold text-primary">Show as a table</summary><div className="mt-2 max-h-72 overflow-auto"><table className="w-full text-left"><thead className="sticky top-0 bg-card"><tr><th className="py-2 pr-4">Day</th>{metrics.map((item) => <th key={item.key} className="py-2 pr-4 text-right">{item.label}</th>)}</tr></thead><tbody className="tabular-nums">{[...daily].reverse().map((entry) => <tr key={entry.day} className="border-t"><td className="py-1.5 pr-4">{day(entry.day)}</td>{metrics.map((item) => <td key={item.key} className="py-1.5 pr-4 text-right">{entry[item.key]}</td>)}</tr>)}</tbody></table></div></details>
    </section>
  );
}

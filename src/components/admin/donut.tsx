"use client";

import { useState } from "react";
import type { DrillFilter } from "@/features/drill";
import { cn } from "@/lib/utils";
import { useDrill } from "./drill";

const R = 50, ROUND = 2 * Math.PI * R, GAP = 2.5;

/** One whole and its parts. The list beside it has every number, and pointing at a part shows it in the middle. */
export function Donut({ parts, unit }: { parts: { name: string; value: number; colour: string; filter: DrillFilter }[]; /** What is counted: one, many. */ unit: [string, string] }) {
  const open = useDrill();
  const [active, setActive] = useState<number | null>(null);
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const share = (value: number) => (total ? Math.round((value / total) * 100) : 0);
  const several = parts.filter((part) => part.value).length > 1;
  const chosen = active === null ? null : parts[active]!;
  const middle = chosen?.value ?? total;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-6">
      <div className="relative aspect-square w-48 max-w-full shrink-0 overflow-hidden">
        <svg viewBox="0 0 120 120" aria-hidden="true" className="chart-turn size-full -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--secondary)" strokeWidth="13" />
          {parts.map((part, index) => {
            const start = parts.slice(0, index).reduce((sum, item) => sum + item.value, 0);
            const length = total ? (part.value / total) * ROUND : 0;
            if (!length) return null;
            return <circle key={part.name} cx="60" cy="60" r={R} fill="none" stroke={part.colour} strokeWidth={active === index ? 17 : 13} strokeDasharray={`${Math.max(1, length - (several ? GAP : 0))} ${ROUND}`} strokeDashoffset={-(start / total) * ROUND} onClick={() => open(part.filter)} onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(null)} className={cn("cursor-pointer transition-[stroke-width,opacity] duration-300", active !== null && active !== index && "opacity-40")} />;
          })}
        </svg>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center"><strong className="font-display text-5xl font-bold leading-none">{middle}</strong><span className="mt-1 text-sm text-muted-foreground">{chosen ? chosen.name : unit[total === 1 ? 0 : 1]}</span></p>
      </div>
      <ul className="grid min-w-40 flex-1 gap-1">
        {parts.map((part, index) => (
          <li key={part.name}><button type="button" aria-haspopup="dialog" onClick={() => open(part.filter)} onFocus={() => setActive(index)} onBlur={() => setActive(null)} onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(null)} className={cn("flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left transition-colors", active === index && "bg-secondary")}>
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: part.colour }} /><span className="flex-1">{part.name}</span><strong className="tabular-nums">{part.value}</strong><span className="w-10 text-right text-sm tabular-nums text-muted-foreground">{share(part.value)}%</span></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

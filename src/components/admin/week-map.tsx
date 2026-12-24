"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { useDrill } from "./drill";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HOURS = ["12 am", "3 am", "6 am", "9 am", "12 pm", "3 pm", "6 pm", "9 pm"];
const shade = (value: number, max: number) => (value ? `color-mix(in oklab, var(--chart) ${Math.round(18 + (value / max) * 82)}%, var(--card))` : "var(--secondary)");

/** When visitors are active: a darker square means more happened in those three hours. */
export function WeekMap({ week }: { week: number[][] }) {
  const open = useDrill();
  const table = useRef<HTMLTableElement>(null);
  const [active, setActive] = useState<[number, number] | null>(null);
  const max = Math.max(...week.flat());
  const busiest = max ? ([week.findIndex((row) => row.includes(max)), week.find((row) => row.includes(max))!.indexOf(max)] as [number, number]) : null;
  const at = active ?? busiest;
  const name = (day: number, part: number) => `${DAYS[day]}, ${HOURS[part]} to ${HOURS[(part + 1) % 8]}`;
  // One stop for the Tab key; the arrow keys move inside.
  const stop = at ?? [0, 0];
  const onKey = (event: KeyboardEvent) => {
    const move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!move) return;
    event.preventDefault();
    const day = Math.min(6, Math.max(0, stop[0]! + move[0]!)), part = Math.min(7, Math.max(0, stop[1]! + move[1]!));
    table.current!.querySelector<HTMLElement>(`[data-slot-at="${day}-${part}"]`)?.focus();
  };
  const times = (value: number) => `${value} ${value === 1 ? "visitor action" : "visitor actions"}`;
  return (
    <>
      <p className="mt-1 min-h-12 text-muted-foreground sm:min-h-6">{at ? <>{active ? "" : "Busiest: "}<strong className="text-foreground">{name(at[0], at[1])}</strong>, {times(week[at[0]]![at[1]]!)}</> : "The busiest hours will appear here."}</p>
      <table ref={table} onKeyDown={onKey} className="mt-4 w-full table-fixed border-separate border-spacing-[3px] text-sm" onPointerLeave={() => setActive(null)}>
        <caption className="sr-only">PDF requests, enquiries and tests by day of the week and time of day, India time</caption>
        <thead><tr><td className="w-10" />{HOURS.map((hour, index) => <th key={hour} scope="col" className="pb-1 text-left text-xs font-normal text-muted-foreground"><span className="sr-only">{hour} to {HOURS[(index + 1) % 8]}</span><span aria-hidden="true" className={cn("whitespace-nowrap", index % 2 && "max-sm:hidden")}>{hour}</span></th>)}</tr></thead>
        <tbody>{week.map((row, day) => (
          <tr key={day}><th scope="row" className="text-left font-normal text-muted-foreground"><span className="sr-only">{DAYS[day]}</span><span aria-hidden="true">{DAYS[day]!.slice(0, 3)}</span></th>
            {row.map((value, part) => <td key={part} className="p-0"><button type="button" data-slot-at={`${day}-${part}`} tabIndex={stop[0] === day && stop[1] === part ? 0 : -1} aria-haspopup="dialog" aria-label={`${name(day, part)}: ${times(value)}`} onClick={() => open({ title: name(day, part), slot: [day, part] })} onFocus={() => setActive([day, part])} onPointerEnter={() => setActive([day, part])} className={cn("block h-7 w-full rounded-[5px] sm:h-8", active?.[0] === day && active[1] === part && "outline-2 outline-foreground")} style={{ background: shade(value, max) }} /></td>)}
          </tr>))}
        </tbody>
      </table>
      <p aria-hidden="true" className="mt-3 flex items-center justify-end gap-1.5 text-sm text-muted-foreground">Fewer{[0, 0.1, 0.4, 0.7, 1].map((part) => <span key={part} className="size-3.5 rounded-[4px]" style={{ background: shade(part, 1) }} />)}More</p>
    </>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronRight, Minus, type LucideIcon } from "lucide-react";
import { SCORE_BANDS } from "@/features/analytics";
import type { DrillFilter } from "@/features/drill";
import { condense, smoothLine } from "@/lib/chart";
import { cn } from "@/lib/utils";
import { DrillButton } from "./drill";
import { Total } from "./total";

export const rowClass = "-mx-2 block w-[calc(100%+1rem)] rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-secondary";

const at = (index: number, more: CSSProperties = {}) => ({ "--at": index, ...more }) as CSSProperties;

export const Card = ({ title, note, action, children, className }: { title: string; note?: string; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={cn("flex min-w-0 flex-col rounded-2xl border bg-card p-5 shadow-xs sm:p-6", className)}>
    <div className="flex flex-wrap items-start justify-between gap-x-4"><div><h2 className="text-xl">{title}</h2>{note && <p className="mt-1 text-muted-foreground">{note}</p>}</div>{action}</div>
    {children}
  </section>
);
export const Quiet = ({ children }: { children: ReactNode }) => <p className="mt-5 grid flex-1 place-items-center rounded-xl border border-dashed px-5 py-8 text-center text-muted-foreground">{children}</p>;

/** One number of the summary, how it changed, and the shape of the period. It sits inside a dl. */
export function Tile({ icon: Icon, label, value, suffix, colour, change, note, filter, children }: { filter: DrillFilter; icon: LucideIcon; label: string; value: number | null; suffix?: string; colour: string; /** Against the period before. */ change: number | null; note: string; children: ReactNode }) {
  const Arrow = !change ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-4 shadow-xs transition-[box-shadow,border-color] hover:border-input hover:shadow-md sm:p-5">
      <dt className="mb-3 flex gap-3 font-semibold leading-snug max-sm:min-h-24 max-sm:flex-col sm:items-center"><span aria-hidden="true" className="grid size-10 place-items-center rounded-xl" style={{ background: `color-mix(in oklab, ${colour} 14%, transparent)`, color: colour }}><Icon className="size-5" /></span>{label}<ChevronRight aria-hidden="true" className="ml-auto size-5 shrink-0 text-muted-foreground max-sm:absolute max-sm:right-4 max-sm:top-6 transition-transform group-hover:translate-x-0.5" /></dt>
      <dd className="flex flex-1 flex-col"><Total value={value} suffix={suffix} />
        <span className="mt-1.5 flex items-start gap-1.5 text-sm leading-snug text-muted-foreground">{change !== null && <Arrow aria-hidden="true" className={cn("size-4 shrink-0", change > 0 && "text-success", change < 0 && "text-notice")} />}{note}</span>
        <span aria-hidden="true" className="mt-auto block pt-4">{children}</span><DrillButton filter={filter} label={`${label}: see details`} className="absolute inset-0 rounded-2xl focus-visible:-outline-offset-4" /></dd>
    </div>
  );
}

export function Spark({ values, colour, id }: { values: number[]; colour: string; id: string }) {
  if (!values.some(Boolean)) return <span className="block h-9" />;
  const points = condense(values, 12), max = Math.max(1, ...points), line = smoothLine(points, max);
  return (
    <span className="relative -mx-4 -mb-4 block h-14 sm:-mx-5 sm:-mb-5">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="chart-wipe absolute inset-x-0 bottom-[3px] h-12 w-full overflow-visible">
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={colour} stopOpacity="0.2" /><stop offset="1" stopColor={colour} stopOpacity="0" /></linearGradient></defs>
        <path d={`${line}L100 100L0 100Z`} fill={`url(#${id})`} /><path d={line} fill="none" stroke={colour} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

export const Meter = ({ value, colour, index = 0 }: { value: number; colour: string; index?: number }) => <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full" style={{ background: `color-mix(in oklab, ${colour} 18%, var(--card))` }}><span className="chart-grow block h-full rounded-full" style={at(index, { width: `${value}%`, background: colour })} /></span>;

/** Names in order of size, each with its number. */
export function RankedBars({ rows }: { rows: { name: string; count: number; filter: DrillFilter }[] }) {
  const most = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ol className="mt-4 grid gap-1">
      {rows.map((row, index) => <li key={row.name}><DrillButton filter={row.filter} className={rowClass}><span className="flex justify-between gap-4"><span className="min-w-0 [overflow-wrap:anywhere]">{row.name}</span><strong className="tabular-nums">{row.count}</strong></span><span aria-hidden="true" className="chart-grow mt-1.5 block h-2.5 rounded-r-[4px] bg-chart" style={at(index, { width: `${(row.count / most) * 100}%` })} /></DrillButton></li>)}
    </ol>
  );
}

/** Every name on one line with its bar, also the ones at zero. */
export function CompactBars({ rows }: { rows: { name: string; count: number; filter: DrillFilter }[] }) {
  const most = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ol className="mt-4 grid flex-1 content-between">
      {rows.map((row, index) => <li key={row.name}><DrillButton filter={row.filter} className={cn(rowClass, "grid min-h-10 grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3", !row.count && "text-muted-foreground")}><span className="leading-snug">{row.name}</span><span aria-hidden="true" className="flex min-h-6 items-center border-l border-input">{row.count > 0 && <span className="chart-grow h-3 rounded-r-[4px] bg-chart" style={at(index, { width: `${(row.count / most) * 100}%` })} />}</span><strong className="text-right tabular-nums">{row.count}</strong></DrillButton></li>)}
    </ol>
  );
}

/** The average as a ring, and how many tests ended in each part of the scale. */
export function Scores({ average, bands }: { average: number; bands: number[] }) {
  const most = Math.max(1, ...bands), round = 2 * Math.PI * 42;
  return (
    <div className="mt-5 grid flex-1 gap-x-8 gap-y-6 sm:grid-cols-[auto_1fr]">
      <div className="relative mx-auto size-36 self-center overflow-hidden">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="chart-turn size-full -rotate-90"><circle cx="50" cy="50" r="42" fill="none" stroke="color-mix(in oklab, var(--series-test) 18%, var(--card))" strokeWidth="9" />{average > 0 && <circle cx="50" cy="50" r="42" fill="none" stroke="var(--series-test)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(average / 100) * round} ${round}`} />}</svg>
        <p className="absolute inset-0 grid place-content-center text-center"><strong className="font-display text-4xl font-bold leading-none">{average}%</strong><span className="mt-1 text-sm text-muted-foreground">average</span></p>
      </div>
      <ul className="grid min-h-52 grid-cols-5 gap-1 sm:gap-2">
        {bands.map((count, index) => <li key={SCORE_BANDS[index]} className="h-full"><DrillButton filter={{ title: `Tests with ${SCORE_BANDS[index]}%`, type: "test", band: index }} className="flex h-full w-full flex-col rounded-lg text-center text-sm transition-colors hover:bg-secondary"><span className="sr-only">{count} {count === 1 ? "test" : "tests"} with {SCORE_BANDS[index]}%</span><span aria-hidden="true" className="flex min-h-0 flex-1 flex-col items-center justify-end border-b border-input"><strong className="mb-1 tabular-nums">{count}</strong><span className="chart-rise w-full max-w-6 rounded-t-[4px] bg-[var(--series-test)]" style={at(index, { height: `${(count / most) * 82}%` })} /></span><span aria-hidden="true" className="mt-1.5 whitespace-nowrap text-xs text-muted-foreground sm:text-sm">{SCORE_BANDS[index]}</span></DrillButton></li>)}
      </ul>
    </div>
  );
}

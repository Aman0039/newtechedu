import { cn, formatDate } from "@/lib/utils";

const parts = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** A date as a page torn from a wall calendar. */
export function CalendarDate({ iso, large, className }: { iso: string; large?: boolean; className?: string }) {
  const part = Object.fromEntries(parts.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]));
  return (
    <time dateTime={iso} className={cn("block shrink-0 overflow-hidden rounded-xl bg-card text-center text-card-foreground", large ? "w-32 lg:w-40" : "w-[4.75rem] border sm:w-24", className)}>
      <span className="sr-only">{formatDate(iso)}</span>
      <span aria-hidden="true" className={cn("block bg-primary font-semibold leading-none text-primary-foreground", large ? "py-2.5 text-xl lg:text-2xl" : "py-1.5 text-base sm:text-lg")}>{part.month}</span>
      <span aria-hidden="true" className={cn("block font-display font-bold leading-none tabular-nums", large ? "pt-4 text-7xl lg:pt-5 lg:text-8xl" : "pt-2.5 text-4xl sm:pt-3 sm:text-5xl")}>{part.day}</span>
      <span aria-hidden="true" className={cn("block leading-none text-muted-foreground", large ? "pb-4 pt-2 text-lg lg:pb-5" : "pb-2.5 pt-1 text-sm sm:pb-3")}>{part.year}</span>
    </time>
  );
}

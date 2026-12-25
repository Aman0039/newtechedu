import { rupees, type Fee } from "@/features/courses";
import { cn } from "@/lib/utils";

/** What a course costs. With an offer, the original price comes first with a red marker line through it. The large size is for the dark top of a course page. */
export function CourseFee({ fee, large, className }: { fee: Fee; large?: boolean; className?: string }) {
  const { original, offer, note } = fee;
  return (
    <div className={className}>
      <p className={cn("flex flex-wrap items-center", large ? "gap-x-5 gap-y-2" : "gap-x-3 gap-y-1")}>
        {offer !== null && <s className={cn("relative leading-none no-underline forced-colors:line-through forced-colors:after:hidden print:line-through print:after:hidden after:absolute after:-inset-x-1 after:top-1/2 after:-translate-y-1/2 after:-rotate-6 after:rounded-full", large ? "text-3xl text-stone-300 after:h-1 after:bg-red-500" : "text-lg text-muted-foreground after:h-[3px] after:bg-red-600")}><span className="sr-only">Original price </span>{rupees(original)}</s>}
        <strong className={cn("font-display leading-none", large ? "text-5xl text-white sm:text-6xl" : "text-2xl")}><span className="sr-only">{offer === null ? "Course fee " : "Offer price "}</span>{rupees(offer ?? original)}</strong>
        {offer !== null && <span className={cn("rounded-full font-semibold", large ? "bg-amber-400 px-3.5 py-1 text-lg leading-tight text-amber-950" : "bg-amber-100 px-2.5 py-0.5 text-sm text-amber-950")}>Save {rupees(original - offer)}</span>}
      </p>
      {note && <p className={cn(large ? "mt-3 text-lg text-stone-300" : "mt-1.5 text-muted-foreground")}>{note}</p>}
    </div>
  );
}

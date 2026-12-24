import { cn } from "@/lib/utils";

/** One of New Tech's own drawings (see features/drawings.mjs). Decoration unless it is given a label. */
export const Drawing = ({ svg, label, className }: { svg: string; label?: string; className?: string }) => (
  <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("[&>svg]:block [&>svg]:h-auto [&>svg]:w-full", className)} dangerouslySetInnerHTML={{ __html: svg }} />
);

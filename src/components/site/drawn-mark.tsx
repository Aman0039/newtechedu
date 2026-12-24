import { cn } from "@/lib/utils";

/** A tick or cross that draws itself once. Always put the meaning in words beside it. */
export const DrawnMark = ({ right = true, className }: { right?: boolean; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className={cn("size-6 shrink-0 [&>path]:[animation-duration:0.45s]", right ? "text-success" : "text-destructive", className)}>
    <circle cx="12" cy="12" r="10" strokeWidth="2" className="opacity-30" />
    {right ? <path className="draw-line" pathLength={1} d="M7 12.5l3.5 3.5L17 9" /> : <path className="draw-line" pathLength={1} d="M8 8l8 8M16 8l-8 8" />}
  </svg>
);

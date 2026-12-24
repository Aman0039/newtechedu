import { cn } from "@/lib/utils";

export function Logo({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight", inverse ? "text-white" : "text-foreground", className)}>
      <svg viewBox="0 0 34 34" className="size-8 shrink-0" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill={inverse ? "#292524" : "#1c1917"} />
        <path d="M9 24V10l16 14V10" fill="none" stroke="#22d3ee" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="24" r="2.8" fill="#fff" /><circle cx="25" cy="10" r="2.8" fill="#fff" />
      </svg>
      New Tech
    </span>
  );
}

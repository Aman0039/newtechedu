import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const pause = 1; // Seconds between two trips.

/** The New Tech network line. It draws itself (CSS), then a packet of data travels along it a few times (SVG). No script is needed. */
export function Route({ width, height, path, travel = path, bold, trips = 6, seconds = 4.5, children, className }: { width: number; height: number; path: string; /** Where the packet goes, when that is not the line itself. */ travel?: string; bold?: boolean; trips?: number; seconds?: number; children?: ReactNode; className?: string }) {
  const line = { d: path, pathLength: 1, className: "draw-line", strokeLinejoin: "round" as const };
  const total = seconds + pause, at = (second: number) => (second / total).toFixed(4);
  const timing = { begin: "1.7s", dur: `${total}s`, repeatCount: trips };
  return (
    <svg viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden="true" className={cn("overflow-visible", className)}>
      {bold && <path {...line} stroke="#0e4a5c" strokeWidth="50" />}
      <path {...line} stroke="#22d3ee" strokeWidth={bold ? 24 : 4} />
      {bold && <path d={path} stroke="#cffafe" strokeWidth="2.5" strokeDasharray="1 13" strokeLinecap="round" className="soft-in" />}
      {children}
      <rect data-packet x="-9" y="-9" width="18" height="18" rx="4" fill="#fbbf24" opacity="0" className="motion-reduce:hidden">
        <animateMotion path={travel} calcMode="spline" keyPoints="0;1;1" keyTimes={`0;${at(seconds)};1`} keySplines=".45 0 .55 1;0 0 1 1" {...timing} />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;${at(0.25)};${at(seconds - 0.3)};${at(seconds)};1`} {...timing} />
      </rect>
    </svg>
  );
}

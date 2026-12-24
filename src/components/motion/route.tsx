"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

/** The New Tech network line. It draws itself (CSS), then a packet of data travels along it a few times. */
export function Route({ width, height, path, travel = path, bold, trips = 6, seconds = 4.5, children, className }: { width: number; height: number; path: string; /** Where the packet goes, when that is not the line itself. */ travel?: string; bold?: boolean; trips?: number; seconds?: number; children?: ReactNode; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const trip = gsap.timeline({ delay: 1.7, repeat: trips - 1, repeatDelay: 1 })
        .to("[data-packet]", { opacity: 1, duration: 0.25 }, 0)
        .to("[data-packet]", { motionPath: { path: "[data-travel]", align: "[data-travel]", alignOrigin: [0.5, 0.5] }, duration: seconds, ease: "power1.inOut" }, 0)
        .to("[data-packet]", { opacity: 0, duration: 0.3 }, seconds - 0.3);
      const watcher = new IntersectionObserver(([entry]) => trip.paused(!entry!.isIntersecting));
      watcher.observe(root.current!);
      return () => watcher.disconnect();
    });
  }, { scope: root });
  const line = { d: path, pathLength: 1, className: "draw-line", strokeLinejoin: "round" as const };
  return (
    <svg ref={root} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden="true" className={cn("overflow-visible", className)}>
      {bold && <path {...line} stroke="#0e4a5c" strokeWidth="50" />}
      <path {...line} stroke="#22d3ee" strokeWidth={bold ? 24 : 4} />
      {bold && <path d={path} stroke="#cffafe" strokeWidth="2.5" strokeDasharray="1 13" strokeLinecap="round" className="soft-in" />}
      <path data-travel d={travel} />
      {children}
      <rect data-packet width="18" height="18" rx="4" fill="#fbbf24" opacity="0" />
    </svg>
  );
}

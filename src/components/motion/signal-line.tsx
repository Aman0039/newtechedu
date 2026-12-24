"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

/** The connection line: draws itself (CSS), then a small packet of data travels along it a few times. */
export function SignalLine({ path, width, height, nodes, className }: { path: string; width: number; height: number; nodes: [number, number][]; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const trip = gsap.timeline({ delay: 1.7, repeat: 5, repeatDelay: 1 })
        .to("[data-packet]", { opacity: 1, duration: 0.25 }, 0)
        .to("[data-packet]", { motionPath: { path: "[data-line]", align: "[data-line]", alignOrigin: [0.5, 0.5] }, duration: 4.5, ease: "power1.inOut" }, 0)
        .to("[data-packet]", { opacity: 0, duration: 0.3 }, 4.2);
      const watcher = new IntersectionObserver(([entry]) => trip.paused(!entry!.isIntersecting));
      watcher.observe(root.current!);
      return () => watcher.disconnect();
    });
  }, { scope: root });
  return (
    <svg ref={root} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden="true" className={cn("overflow-visible", className)}>
      <path data-line className="draw-line" pathLength={1} d={path} stroke="#0891b2" strokeWidth="2" />
      {nodes.map(([x, y], index) => <circle key={`${x}-${y}`} className="pop-node" style={{ "--at": index } as React.CSSProperties} cx={x} cy={y} r="6" fill="#fafaf9" stroke="#0891b2" strokeWidth="2.5" />)}
      <circle data-packet r="5" fill="#0891b2" opacity="0" />
    </svg>
  );
}

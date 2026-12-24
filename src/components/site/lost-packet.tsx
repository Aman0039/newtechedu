"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/components/motion/gsap";

/** Where the packet ends up. It appears as the moving one, which starts after 1.7s, fades out at the same place. */
export function LostPacket({ after }: { after: number }) {
  const root = useRef<SVGGElement>(null);
  useGSAP(() => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const arrive = gsap.to(root.current, { opacity: 1, duration: 0.3, delay: 1.7 + after - 0.3 });
    const watcher = new IntersectionObserver(([entry]) => arrive.paused(!entry!.isIntersecting));
    watcher.observe(root.current!.ownerSVGElement!);
    return () => watcher.disconnect();
  });
  return <g ref={root} className="motion-safe:opacity-0"><rect x="497" y="191" width="18" height="18" rx="4" fill="#fbbf24" transform="rotate(20 506 200)" /><text x="528" y="184" fontSize="34" fill="#fbbf24" className="font-display font-bold">?</text></g>;
}

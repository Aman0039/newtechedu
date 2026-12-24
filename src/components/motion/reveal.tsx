"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./gsap";

/** Fades in the direct children as they scroll into view. Anything already on screen is left alone. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const below = [...root.current!.children].filter((child) => child.getBoundingClientRect().top > window.innerHeight);
      if (!below.length) return;
      gsap.set(below, { opacity: 0, y: 28 });
      ScrollTrigger.batch(below, { start: "top 90%", once: true, onEnter: (items) => gsap.to(items, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out", clearProps: "opacity,transform" }) });
    });
  }, { scope: root });
  return <div ref={root} className={className}>{children}</div>;
}

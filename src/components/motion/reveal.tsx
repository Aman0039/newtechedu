"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MOTION_OK } from "./ok";

/** Fades in the direct children as they scroll into view. Anything already on screen is left alone. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const show = (child: HTMLElement) => { child.style.opacity = ""; };
    const watcher = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, place) => {
        watcher.unobserve(target);
        show(target as HTMLElement);
        target.animate([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: place * 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" });
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    const below = ([...root.current!.children] as HTMLElement[]).filter((child) => child.getBoundingClientRect().top > window.innerHeight);
    for (const child of below) { child.style.opacity = "0"; watcher.observe(child); }
    return () => { watcher.disconnect(); below.forEach(show); };
  }, []);
  return <div ref={root} className={className}>{children}</div>;
}

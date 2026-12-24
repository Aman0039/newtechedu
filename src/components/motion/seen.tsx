"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MOTION_OK } from "./gsap";

/** Marks its content when the visitor first sees it, so a CSS animation can play at its own speed however fast they scroll. data-seen is "wait", then "now". */
export function Seen({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = root.current!;
    if (!window.matchMedia(MOTION_OK).matches) return;
    if (box.getBoundingClientRect().top > window.innerHeight) box.dataset.seen = "wait";
    const watcher = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) { box.dataset.seen = "now"; watcher.disconnect(); } }, { threshold: 0.45 });
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);
  return <div ref={root} className={className}>{children}</div>;
}

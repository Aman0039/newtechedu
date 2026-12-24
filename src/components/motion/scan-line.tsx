"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

/** A line of light that passes down its parent again and again while something is being checked. */
export default function ScanLine({ running }: { running: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const line = root.current!.firstElementChild;
    if (!running) { gsap.to(line, { autoAlpha: 0, duration: 0.3, overwrite: true }); return; }
    if (window.matchMedia(MOTION_OK).matches) gsap.fromTo(line, { yPercent: -100, autoAlpha: 1 }, { yPercent: 250, duration: 1.6, ease: "sine.inOut", repeat: -1, overwrite: true });
  }, { scope: root, dependencies: [running] });
  return (
    <div ref={root} data-scan={running ? "" : undefined} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
      <div className="invisible flex h-2/5 items-end bg-linear-to-b from-transparent to-signal/35"><span className="h-[3px] w-full bg-signal shadow-[0_0_16px_2px_rgb(34_211_238/0.7)]" /></div>
    </div>
  );
}

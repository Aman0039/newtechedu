"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./gsap";

/** Counts up when scrolled into view. A number that is already on screen is simply shown, so it never jumps back to 0. */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const node = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const span = node.current!;
    const show = (number: number) => { span.textContent = `${number}${suffix}`; };
    show(value);
    gsap.matchMedia().add(MOTION_OK, () => {
      if (span.getBoundingClientRect().top < window.innerHeight) return;
      const counter = { now: 0 };
      const count = gsap.to(counter, { now: value, duration: 1.4, ease: "power2.out", snap: { now: 1 }, paused: true, onUpdate: () => show(counter.now) });
      show(0);
      ScrollTrigger.create({ trigger: span, start: "top 95%", once: true, onEnter: () => count.play() });
      return () => show(value);
    });
  }, { dependencies: [value, suffix], revertOnUpdate: true });
  return <span ref={node} className="tabular-nums">{`${value}${suffix}`}</span>;
}

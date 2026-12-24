"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { HomeLink } from "./home-link";

/** Appears after most of a screen has been scrolled, and opens the first screen of the home page. */
export function HomeButton() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight * 0.9);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <HomeLink aria-label="Home" title="Home" className={cn("fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 grid size-14 place-items-center rounded-2xl bg-ink text-white shadow-lg ring-1 ring-white/15 transition-[opacity,visibility,background-color] duration-200 hover:bg-primary motion-reduce:transition-none sm:bottom-6 sm:right-6", shown ? "visible opacity-100" : "invisible opacity-0")}>
      <svg viewBox="0 0 28 28" aria-hidden="true" className="size-7" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 12.200 14 5.500l8 6.700V21a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 6 21z" className="fill-signal/20" />
        <path d="M3.500 14.200 12.600 6.500a2.200 2.200 0 0 1 2.800 0l9.100 7.700M6 12.300V21a2.500 2.500 0 0 0 2.500 2.500h11A2.500 2.500 0 0 0 22 21v-8.700" stroke="currentColor" />
        <path d="M11.300 23.300v-5.100a2.700 2.700 0 0 1 5.400 0v5.100" className="fill-signal stroke-signal" />
      </svg>
    </HomeLink>
  );
}

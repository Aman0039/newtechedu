"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, RadioTower, Router, Server, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Drawing } from "./drawing";

const steps = [
  { icon: Smartphone, title: "You ask for a page", text: "You type a website name. DNS changes that name into a number computers understand." },
  { icon: Router, title: "The router sends it out", text: "Your router is the door between your home network and the internet." },
  { icon: RadioTower, title: "The provider carries it", text: "Your internet company passes the request along cables and towers." },
  { icon: Server, title: "The server finds it", text: "A computer that is always on receives the request and picks the right page." },
  { icon: FileText, title: "The page comes back", text: "It returns in small pieces called packets. Your browser joins them and shows the page." },
];
// React sets the inner HTML again on every render, which would wipe what GSAP has moved. memo keeps the picture out of it.
const Picture = memo(Drawing);

export function InternetJourney({ art }: { art: string }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(steps.length);

  // The movement needs GSAP, so it is fetched when the visitor first scrolls. The section is at least a screen away by then.
  useEffect(() => {
    let gone = false, asked = false, stop: (() => void) | undefined;
    const load = () => {
      if (asked) return;
      asked = true;
      window.removeEventListener("scroll", load); near.disconnect();
      void import("./journey-motion").then(({ startJourney }) => { if (!gone) stop = startJourney(root.current!, setActive, steps.length); }, () => undefined); // Without it the finished drawing stays.
    };
    const near = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) load(); }, { rootMargin: "600px 0px" });
    near.observe(root.current!);
    if (window.scrollY > 0) load(); // Scrolled before the page was ready.
    else window.addEventListener("scroll", load, { passive: true });
    return () => { gone = true; window.removeEventListener("scroll", load); near.disconnect(); stop?.(); };
  }, []);

  return (
    <section ref={root} aria-labelledby="journey-title" className="bg-ink text-white">
      <div data-hold className="journey"><div data-scene className="shell section">
        <div className="journey-grid">
          <div className="[grid-area:head]">
            <h2 id="journey-title" className="text-3xl sm:text-4xl lg:text-3xl xl:text-4xl">What happens when you open a website?</h2>
            <p className="mt-3 text-lg text-stone-300">Follow one message from your phone to a server and back.</p>
          </div>
          <div data-art className="-mx-5 overflow-hidden bg-[#0b2027] [grid-area:art] md:-mx-8 lg:mx-0 lg:self-center lg:rounded-2xl"><Picture svg={art} /></div>
          <ol data-steps className="flex flex-col [grid-area:steps]">
            {steps.map((step, index) => {
              const reached = index <= active, now = index === active;
              return (
                <li key={step.title} aria-current={now ? "step" : undefined} className="relative flex flex-1 gap-4 pb-8 last:flex-none last:pb-0 lg:pb-3">
                  {index < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[23px] top-12 w-0.5 bg-stone-700"><span data-line className="block h-full origin-top bg-signal" /></span>}
                  <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl border-2 transition-colors duration-200", now ? "border-signal bg-signal text-ink" : reached ? "border-signal bg-ink text-signal" : "border-stone-700 bg-ink text-stone-400")}><step.icon className="size-6" aria-hidden="true" /></span>
                  <div><h3 className="text-xl">{step.title}</h3><p className={cn("leading-snug transition-colors duration-200", reached ? "text-stone-200" : "text-stone-400")}>{step.text}</p></div>
                </li>
              );
            })}
          </ol>
          <Button asChild size="lg" className="self-start justify-self-start bg-signal max-[319px]:px-4 text-cyan-950 [grid-area:link] hover:bg-cyan-300"><Link href="/resources">Get the full guide as a PDF<ArrowRight /></Link></Button>
        </div>
      </div></div>
    </section>
  );
}

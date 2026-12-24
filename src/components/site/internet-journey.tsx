"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Laptop, RadioTower, Router, Server } from "lucide-react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  { icon: Laptop, title: "You ask for a page", text: "You type a website name. DNS changes that name into a number computers understand." },
  { icon: Router, title: "The router sends it out", text: "Your router is the door between your home network and the internet." },
  { icon: RadioTower, title: "The provider carries it", text: "Your internet company passes the request along cables and towers." },
  { icon: Server, title: "The server finds it", text: "A computer that is always on receives the request and picks the right page." },
  { icon: FileText, title: "The page comes back", text: "It returns in small pieces called packets. Your browser joins them and shows the page." },
];

export function InternetJourney() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(steps.length);

  useGSAP(() => {
    const media = gsap.matchMedia();
    // Large screens: the scene holds still while scrolling moves the message along. CSS does the holding (see .journey),
    // so the page has its full height from the start, and links and the Back button land in the right place.
    media.add(`(min-width: 1024px) and (min-height: 600px) and ${MOTION_OK}`, () => {
      setActive(0);
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "[data-hold]", start: "top top", end: "bottom bottom", scrub: 0.6 }, onUpdate() { setActive(Math.floor(this.progress() * (steps.length - 1) + 0.12)); } }) // follows the dot itself, which trails the scroll a little
        .fromTo("[data-track]", { scaleX: 0 }, { scaleX: 1 }, 0)
        .fromTo("[data-packet]", { left: "0%" }, { left: "100%" }, 0);
      return () => setActive(steps.length);
    });
    // Phones: the line simply grows beside the steps.
    media.add(`(max-width: 1023px) and ${MOTION_OK}`, () => {
      const rail = root.current!.querySelector<HTMLElement>("[data-rail]")!;
      const items = [...root.current!.querySelectorAll<HTMLElement>("[data-steps] > li")];
      const light = (progress: number) => setActive(items.findLastIndex((item) => item.offsetTop <= rail.offsetHeight * progress + 6));
      light(0);
      gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 75%", end: "bottom 60%", scrub: true }, onUpdate() { light(this.progress()); } });
      return () => setActive(steps.length);
    });
    // Closing the notice moves the page up, so measure the scroll positions again.
    const measure = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    window.addEventListener("nt-notice", measure);
    return () => window.removeEventListener("nt-notice", measure);
  }, { scope: root });

  return (
    <section ref={root} aria-labelledby="journey-title" className="bg-ink text-white">
      <div data-hold className="journey"><div data-scene className="shell section">
        <h2 id="journey-title" className="max-w-2xl text-3xl sm:text-4xl lg:max-w-none lg:text-5xl">What happens when you open a website?</h2>
        <p className="mt-4 max-w-xl text-lg text-stone-300">Follow one message from your laptop to a server and back.</p>
        <div className="relative mt-12 lg:mt-14">
          <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-8 hidden h-0.5 bg-stone-700 lg:block">
            <div data-track className="h-full origin-left bg-signal" />
            <span data-packet className="absolute -top-[7px] left-full size-4 -translate-x-1/2 rounded-full bg-white ring-4 ring-signal/50" />
          </div>
          <div aria-hidden="true" className="absolute bottom-10 left-8 top-8 w-0.5 bg-stone-700 lg:hidden"><div data-rail className="h-full origin-top bg-signal" /></div>
          <ol data-steps className="relative grid gap-9 lg:grid-cols-5 lg:gap-6">
            {steps.map((step, index) => {
              const reached = index <= active;
              return (
                <li key={step.title} aria-current={index === active ? "step" : undefined} className="flex gap-5 lg:flex-col lg:items-center lg:text-center">
                  <span className={cn("grid size-16 shrink-0 place-items-center rounded-xl border-2 bg-ink transition-colors duration-300", reached ? "border-signal text-signal" : "border-stone-700 text-stone-400")}><step.icon className="size-7" aria-hidden="true" /></span>
                  <div><h3 className="text-xl">{step.title}</h3><p className={cn("mt-1.5 transition-colors duration-300", reached ? "text-stone-200" : "text-stone-400")}>{step.text}</p></div>
                </li>
              );
            })}
          </ol>
        </div>
        <Button asChild size="lg" className="mt-14 lg:mt-12 bg-signal text-cyan-950 hover:bg-cyan-300"><Link href="/resources">Get the full guide as a PDF<ArrowRight /></Link></Button>
      </div></div>
    </section>
  );
}

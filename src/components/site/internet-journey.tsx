"use client";

import { memo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, RadioTower, Router, Server, Smartphone } from "lucide-react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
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
// How long each leg of the route takes, and how long the packet waits at each station, in seconds at full pace.
const legs = [1, 1, 2.2, 1.7], waits = [0.25, 0.35, 0.35, 0.7];

/**
 * Scrolling says how far the story should be. The story then walks there smoothly and never runs, so a fast flick
 * of the wheel or thumb cannot turn it into a blur.
 */
function walk(trip: gsap.core.Timeline, scroll: ScrollTrigger.Vars, place = (progress: number) => progress * trip.duration()) {
  let goal = 0;
  const step = (_: number, delta: number) => {
    const gap = goal - trip.time(), most = Math.min(delta, 100) / 1000;
    if (Math.abs(gap) < 0.002) { trip.time(goal); gsap.ticker.remove(step); } else trip.time(trip.time() + gsap.utils.clamp(-most, most, gap * (1 - Math.exp(-delta / 250))));
  };
  const aim = ({ progress }: ScrollTrigger) => { goal = place(progress); gsap.ticker.add(step); };
  ScrollTrigger.create({ ...scroll, onUpdate: aim, onRefresh: aim });
  return () => gsap.ticker.remove(step);
}

// React sets the inner HTML again on every render, which would wipe what GSAP has moved. memo keeps the picture out of it.
const Picture = memo(Drawing);

export function InternetJourney({ art }: { art: string }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(steps.length);

  useGSAP(() => {
    const media = gsap.matchMedia(), find = gsap.utils.selector(root);
    const travel = (lines: Element[]) => {
      const packet = find("[data-packet]"), pieces = find("[data-piece]"), drawn = find<SVGPathElement>("[data-leg]"), halos = find("[data-halo]"), arrivals = [0];
      // The lights follow the packet itself, not the scrolling.
      const trip = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate() { if (lines.length) setActive(arrivals.findLastIndex((arrival) => this.time() >= arrival - 0.001)); } });
      gsap.set(packet, { x: 84, y: 214 });
      gsap.set(pieces, { opacity: 0 });
      let now = 0;
      legs.forEach((seconds, index) => {
        const path = drawn[index]!, move = { motionPath: path, duration: seconds, ease: "sine.inOut" };
        now += waits[index]!;
        trip.to(packet, move, now).fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: seconds, ease: "sine.inOut" }, now);
        if (lines[index]) trip.fromTo(lines[index], { scaleY: 0 }, { scaleY: 1, duration: seconds, ease: "sine.inOut" }, now);
        if (index === 3) pieces.forEach((piece, place) => trip.set(piece, { opacity: 1 }, now + 0.22 * (place + 1)).to(piece, move, now + 0.22 * (place + 1)));
        now += seconds;
        arrivals.push(now);
        if (halos[index]) trip.from(halos[index], { attr: { r: 0 }, duration: 0.3, ease: "power2.out" }, now);
        if (index === 2) trip.to(packet, { y: 212, duration: waits[3]! - 0.1 }, now + 0.05); // up through the server, where the page is found
      });
      // Back home: the packets drop into the phone and the page appears line by line.
      [...packet, ...pieces].forEach((piece, place) => trip.to(piece, { y: 188, opacity: 0, duration: 0.25 }, now + 0.05 + 0.22 * place));
      trip.from(find("[data-page] > *"), { opacity: 0, duration: 0.15, stagger: 0.15 }, now + 0.2);
      trip.to({}, { duration: 0.35 });
      return { trip, arrivals };
    };

    // Large screens: the scene holds still while scrolling moves the message along. CSS does the holding (see .journey),
    // so the page has its full height from the start, and links and the Back button land in the right place.
    media.add(`(min-width: 1024px) and (min-height: 600px) and ${MOTION_OK}`, () => {
      setActive(0);
      const stop = walk(travel(find("[data-line]")).trip, { trigger: "[data-hold]", start: "top top", end: "bottom bottom" });
      return () => { stop(); setActive(steps.length); };
    });
    // Phones and tablets held upright: the drawing stays in view (see .journey-grid) and the packet arrives as its step comes up below.
    media.add(`(max-width: 1023.98px) and (orientation: portrait) and ${MOTION_OK}`, () => {
      setActive(0);
      const { trip, arrivals } = travel(find("[data-line]")), last = steps.length - 1;
      const stop = walk(trip, { trigger: "[data-steps]", start: "top 85%", endTrigger: "[data-steps] > li:last-child", end: "top 85%" }, (progress) => { if (progress === 1) return trip.duration(); const at = progress * last, index = Math.floor(at); return gsap.utils.interpolate(arrivals[index]!, arrivals[index + 1]!, at - index); });
      return () => { stop(); setActive(steps.length); };
    });
    // On its side a phone has no room for both, so the packet makes its trip while the drawing is on screen.
    media.add(`(max-width: 1023.98px) and (orientation: landscape) and ${MOTION_OK}`, () => walk(travel([]).trip, { trigger: "[data-art]", start: "top 60%", end: "top 20%" }));
    // Closing the notice moves the page up, so measure the scroll positions again.
    const measure = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    window.addEventListener("nt-notice", measure);
    return () => window.removeEventListener("nt-notice", measure);
  }, { scope: root });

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

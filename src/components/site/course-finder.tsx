"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { DrawnMark } from "./drawn-mark";

/** The sliding of the cards is fetched at the first sign of a visitor, so it never holds up the page itself. */
const signs = ["pointermove", "pointerdown", "keydown", "scroll"];
const features = () => new Promise<void>((start) => signs.forEach((sign) => window.addEventListener(sign, () => start(), { once: true, passive: true }))).then(() => import("motion/react")).then((motion) => motion.domMax);
const onHash = (update: () => void) => { window.addEventListener("hashchange", update); return () => window.removeEventListener("hashchange", update); };

/** Choosing a goal slides its courses to the front. The rest stay below, so nothing is ever hidden. */
export function CourseFinder({ courses, goals }: { courses: { slug: string; card: ReactNode }[]; goals: { label: string; courses: string[] }[] }) {
  const [goal, setGoal] = useState("");
  const linked = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => ""); // The course a link brought the visitor to.
  const fits = goals.find((item) => item.label === goal)?.courses ?? [];
  const ordered = [...fits.map((slug) => courses.find((course) => course.slug === slug)!), ...courses.filter((course) => !fits.includes(course.slug))];
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0.08, duration: 0.85 }}>
        <section className="shell py-14 lg:py-20">
          <fieldset className="min-w-0">
            <legend><h2 className="text-3xl sm:text-4xl">What do you want to do?</h2></legend>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {["", ...goals.map((item) => item.label)].map((value) => (
                <label key={value} className="relative flex min-h-12 cursor-pointer items-center rounded-full border border-input bg-card px-4 sm:px-5 font-semibold transition-colors hover:border-primary has-checked:border-primary has-checked:text-white has-focus-visible:ring-[3px] has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
                  <input type="radio" name="goal" value={value} checked={goal === value} onChange={() => setGoal(value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                  {goal === value && <m.span layoutId="goal" aria-hidden="true" className="absolute -inset-px rounded-full bg-primary" />}
                  <span className="relative">{value || "Show all courses"}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p role="status" className="mt-5 text-lg text-muted-foreground">{!goal ? courses.length === 1 ? "Our course is below." : `All ${courses.length} courses are below.` : fits.length === 1 ? "1 course fits this goal and comes first." : `${fits.length} courses fit this goal and come first.`}</p>
          {/* The browser must not scroll along with a card that moves away. The page already leaves room for the menu bar above a linked course. */}
          <ul className="mt-8 grid gap-6 [overflow-anchor:none] lg:grid-cols-2">
            {ordered.map(({ slug, card }) => {
              const fit = fits.includes(slug);
              return (
                <m.li key={slug} id={slug} layout="position" className={cn("relative min-w-0 rounded-xl", fit ? "z-10 ring-2 ring-primary" : slug === linked && "ring-2 ring-ring")}>
                  {fit && <p className="pop-node absolute -top-4 left-5 z-10 flex items-center gap-1.5 rounded-full bg-primary py-1 pl-2 pr-3.5 font-semibold text-white"><DrawnMark className="size-5 text-white" />Fits your goal</p>}
                  {card}
                </m.li>
              );
            })}
          </ul>
        </section>
      </MotionConfig>
    </LazyMotion>
  );
}

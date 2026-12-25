"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import DepthCarousel, { type DepthCarouselHandle } from "@/components/bits/DepthCarousel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { onDark } from "./page-header";

interface Card { name: string; slug: string; duration: string; short: string; art: ReactNode }

/** What is on the student's screen in every course. Drag, tap a card behind, or use the arrow keys. */
export function CourseDeck({ cards }: { cards: Card[] }) {
  const deck = useRef<DepthCarouselHandle>(null);
  const [at, setAt] = useState(0);
  const card = cards[at]!;
  const arrow = cn("size-12 rounded-full", onDark.outline);
  return (
    <div>
      <DepthCarousel handle={deck} label="Courses" duration={950} onChange={setAt} cardWidth="min(560px, 82cqw)" cardRatio={214 / 380} tint="#1c1917" items={cards.map((item) => ({ label: item.name, content: item.art }))} />
      <div className="mt-6 flex items-end justify-between gap-4">
        {/* Each part keeps to one line, so the page below never moves when the course changes. */}
        <p aria-live="polite" className="min-w-0"><span key={card.slug} className="enter-side block"><strong className="block font-display text-2xl leading-tight">{card.name}</strong><span className="block text-stone-300">{card.short}<span className="max-sm:hidden">, </span><span className="max-sm:block">{card.duration}</span></span></span></p>
        <div className="flex shrink-0 items-center gap-2"><Button type="button" size="icon" variant="outline" className={arrow} aria-label="Previous course" onClick={() => deck.current?.step(-1)}><ChevronLeft className="size-5" /></Button><Button type="button" size="icon" variant="outline" className={arrow} aria-label="Next course" onClick={() => deck.current?.step(1)}><ChevronRight className="size-5" /></Button></div>
      </div>
      <Button asChild size="lg" className={cn("mt-5 w-full sm:w-auto", onDark.primary)}><a href={`#${card.slug}`}>{card.name.length > 14 ? "See this course" : `See what ${card.name} covers`}<ArrowDown /></a></Button>
    </div>
  );
}

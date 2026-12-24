"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import CardSwap, { Card, type CardSwapHandle } from "@/components/bits/CardSwap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { onDark } from "./page-header";

/** Real pages of the study guide, in public/images/guide. Draw them again when the guide's design changes. */
const pages = ["Front page", "How the Internet Works", "Networking Basics", "Important Full Forms", "Important Questions"];
const RIGHT = { x: 1, y: 0 };

export function GuidePages() {
  const deck = useRef<CardSwapHandle>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const arrow = cn("size-12 rounded-full", onDark.outline);
  // Whoever turns a page wants to look at it, so the pages stop moving by themselves.
  const turn = (way: "next" | "prev") => { setPlaying(false); deck.current?.[way](); };
  return (
    <div className="mx-auto max-w-md lg:max-w-none">
      <div className="h-[21.5rem] [--swap-scale:0.64] sm:h-[27rem] sm:[--swap-scale:0.8] lg:[@media(min-height:860px)]:h-[33rem] lg:[@media(min-height:860px)]:[--swap-scale:0.98]">
        <CardSwap ref={deck} label="Pages from the study guide" intro={false} autoplay={playing} delay={4500} speed={0.8} onChange={setAt} exit={RIGHT} width={320} height={452} cardDistance={64} verticalDistance={30} depth={60} skewAmount={3} visibleCards={5} bounce={0.15} parallax={0.12} hoverSpread={0.08} dim={0.55} cardRadius={10}>
          {pages.map((name, index) => <Card key={name} style={{ background: "#1c1917", "--swap-tile-edge": "rgba(255, 255, 255, 0.2)" } as CSSProperties}><Image src={`/images/guide/${index + 1}.webp`} alt={index ? `Chapter page: ${name}` : "Front page of the study guide"} width={640} height={905} unoptimized loading={index ? "lazy" : "eager"} draggable={false} className="size-full object-cover" /></Card>)}
        </CardSwap>
      </div>
      <div className="mt-3 flex justify-between gap-x-4 gap-y-3 max-sm:flex-col sm:items-center">
        <p aria-live={playing ? "off" : "polite"} className="min-w-0 leading-snug text-stone-300">From the guide<strong className="block font-display text-xl text-white">{pages[at]}</strong></p>
        <div className="flex shrink-0 gap-2">
          <Button type="button" size="icon" variant="outline" className={arrow} aria-label="Previous page" onClick={() => turn("prev")}><ChevronLeft /></Button>
          <Button type="button" size="icon" variant="outline" className={cn(arrow, "motion-reduce:hidden")} aria-label={playing ? "Pause the pages" : "Play the pages"} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</Button>
          <Button type="button" size="icon" variant="outline" className={arrow} aria-label="Next page" onClick={() => turn("next")}><ChevronRight /></Button>
        </div>
      </div>
    </div>
  );
}

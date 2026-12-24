"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { useUpgrade } from "@/components/motion/use-upgrade";

const WebThreads = dynamic(() => import("@/components/bits/WebThreads"), { ssr: false });
const colours = ["#0e7490", "#22d3ee", "#155e75"];

/** Threads of light behind the hero. The soft glow underneath is what phones and the first moment show. */
export function HeroThreads() {
  const ready = useUpgrade();
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_78%_45%,rgb(8_145_178/0.28),transparent)]">
        {ready && <div className="soft-in absolute inset-0 opacity-45"><WebThreads paused={paused} colors={colours} coreColor="#cffafe" threadCount={7} speed={0.12} spread={0.32} position={0.58} pinch={0.02} brightness={0.5} grain={0} mouseInteraction={false} pulseOnClick={false} dpr={1.25} /></div>}
      </div>
      {ready && <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play background animation" : "Pause background animation"} className="soft-in absolute bottom-3 left-3 max-xl:left-1/2 z-10 grid size-11 place-items-center rounded-full text-stone-400 transition-colors hover:bg-white/10 hover:text-white">{paused ? <Play className="size-4" /> : <Pause className="size-4" />}</button>}
    </>
  );
}

import Link from "next/link";
import { ArrowRight, BadgeCheck, ShieldCheck } from "lucide-react";
import Magnet from "@/components/bits/Magnet";
import { SignalLine } from "@/components/motion/signal-line";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/schemas";
import { DirectorCard } from "./director-card";

export function Hero({ profile }: { profile: Profile }) {
  return (
    <section className="relative overflow-hidden">
      <div className="shell grid items-center gap-12 pb-36 pt-12 lg:grid-cols-[1.35fr_1fr] lg:pb-44 lg:pt-20">
        <div>
          <h1 className="text-[2.75rem] leading-[1.05] sm:text-6xl lg:text-7xl">Learn computers by using them.</h1>
          <p className="enter mt-6 max-w-xl text-lg text-stone-700 sm:text-xl">Practical ADCA, DCA, Tally, GST and office courses in Daudnagar, with a certificate anyone can verify.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnet padding={50} magnetStrength={5} maxOffset={10} wrapperClassName="max-sm:w-full"><Button asChild size="lg" className="w-full"><Link href="/courses">Explore courses<ArrowRight /></Link></Button></Magnet>
            <Button asChild size="lg" variant="outline"><Link href="/practice">Practise free</Link></Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-stone-700">
            <li className="flex items-center gap-2"><BadgeCheck className="size-5 text-success" aria-hidden="true" />Government registered</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-5 text-success" aria-hidden="true" />ISO certified</li>
          </ul>
        </div>
        <div className="lg:justify-self-end"><DirectorCard profile={profile} /></div>
      </div>
      <SignalLine className="pointer-events-none absolute inset-x-0 bottom-8 mx-auto w-[max(100%,48rem)]" width={1440} height={110} path="M0 84C220 84 250 24 430 24S700 92 900 84s240-58 540-46" nodes={[[430, 24], [900, 84], [1206, 45]]} />
    </section>
  );
}

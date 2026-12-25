import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, CircleHelp, MessageCircle, Monitor, ShieldCheck } from "lucide-react";
import Magnet from "@/components/bits/Magnet";
import { Route } from "@/components/motion/route";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HeroThreads } from "./hero-threads";
import { onDark } from "./page-header";

/** The four points of the N, in the order the line reaches them. */
const stops = [
  { href: "/courses", label: "Courses", icon: Monitor, place: "left-1/4 top-[86%]", at: 0 },
  { href: "/practice", label: "Practice", icon: CircleHelp, place: "left-1/4 top-[12%]", at: 1 },
  { href: "/#enquire", label: "Enquire", icon: MessageCircle, place: "left-3/4 top-[86%]", at: 2.6 },
  { href: "/resources", label: "Study guide", icon: BookOpen, place: "left-3/4 top-[12%]", at: 3.6 },
];

const list = new Intl.ListFormat("en-GB"); // "A, B and C"

export function Hero({ courses }: { courses: string[] }) {
  return (
    <section className="relative overflow-hidden bg-ink text-white -mt-20 pt-20">{/* The glow also fills the space behind the floating bar. */}
      <HeroThreads />
      <div className="shell relative grid items-center gap-y-6 py-10 sm:gap-y-8 lg:min-h-[calc(100svh-var(--above))] lg:grid-cols-[1.25fr_1fr] lg:content-center lg:gap-x-10 lg:py-6 [&>*]:min-w-0">
        {/* On phones the N comes between the words and the buttons. On large screens it stands beside both. */}
        <div className="lg:self-end">
          <h1 className="text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-7xl">Learn computers by using them.</h1>
          <p className="enter mt-6 max-w-xl text-lg text-stone-300 sm:text-xl">Practical {list.format(courses)} {courses.length === 1 ? "course" : "courses"} in Daudnagar, with a certificate anyone can verify.</p>
        </div>
        <nav aria-label="Popular pages" className="relative mx-auto w-full max-w-[18.5rem] sm:max-w-md lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:[@media(min-height:820px)]:max-w-lg">
          <Route bold trips={1} seconds={3.2} width={500} height={500} path="M125 430V60L375 430V60" className="block w-full" />
          {stops.map((stop) => (
            <Link key={stop.label} href={stop.href} style={{ "--at": stop.at } as React.CSSProperties} className={cn("pop-node absolute flex min-h-12 -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2.5 font-display font-bold text-ink shadow-lg shadow-black/40 transition-colors hover:bg-cyan-100 max-[359px]:px-3 max-[359px]:text-sm sm:px-5 sm:text-lg", stop.place)}><stop.icon className="size-5 text-primary" aria-hidden="true" />{stop.label}</Link>
          ))}
        </nav>
        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnet padding={50} magnetStrength={5} maxOffset={10} wrapperClassName="max-sm:w-full"><Button asChild size="lg" className={cn("w-full", onDark.primary)}><Link href="/courses">Explore courses<ArrowRight /></Link></Button></Magnet>
            <Button asChild size="lg" variant="outline" className={onDark.outline}><Link href="/practice">Practise free</Link></Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-semibold text-stone-200">
            <li className="flex items-center gap-2"><BadgeCheck className="size-5 text-signal" aria-hidden="true" />Government registered</li>
            <li className="flex items-center gap-2"><ShieldCheck className="size-5 text-signal" aria-hidden="true" />ISO certified</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

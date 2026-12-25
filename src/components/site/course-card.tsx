import Link from "next/link";
import { Check } from "lucide-react";
import BorderGlow from "@/components/bits/BorderGlow";
import { Badge } from "@/components/ui/badge";
import { drawings, type PublicCourse } from "@/features/courses";
import { courseArt } from "@/features/drawings.mjs";
import { cn } from "@/lib/utils";
import { CourseFee } from "./course-fee";
import { CoursePicture } from "./course-picture";
import { Drawing } from "./drawing";

const glow = ["#22d3ee", "#0891b2", "#fbbf24"];
/** Drawings below the screen are not worked out until the visitor comes near. The fixed shape keeps their place. */
const waits = "aspect-[380/214] [content-visibility:auto]";

/** The edge lights up towards the pointer. Brief cards are for the home page, where a `wide` one fills three of five columns with its picture as tall as its neighbour's. */
export function CourseCard({ course, brief = false, wide = false, alone = false }: { course: PublicCourse; brief?: boolean; wide?: boolean; /** It fills the whole row. */ alone?: boolean }) {
  // The picture's own background fills its side of the card, so a taller card never crops the picture.
  const svg = courseArt(drawings[course.art]).replace("<svg ", '<svg preserveAspectRatio="xMidYMax meet" '), backdrop = { background: /#\w+/.exec(svg)![0] };
  const about = (
    <>
      <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 text-2xl [overflow-wrap:anywhere]">{course.name}</h3>{course.badge && <Badge className="shrink-0 bg-accent text-accent-foreground">{course.badge}</Badge>}</div>
      <p className="mt-1 font-semibold text-primary">{course.duration}</p>
      {course.fee && <CourseFee fee={course.fee} className="mt-3" />}
      <p className={cn("text-muted-foreground", brief ? "mt-3" : "mt-2")}>{course.description}</p>
    </>
  );
  const page = `/courses/${course.slug}`, words = "inline-block font-semibold text-primary underline-offset-4 hover:underline";
  const link = <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 self-start pt-5"><Link href={page} className={words}>{brief ? `See what ${course.name} covers` : `${course.name} course details`}</Link>{!brief && <Link href={`${page}#enquire`} className={words}>Ask about {course.name}</Link>}</div>;
  return (
    <BorderGlow backgroundColor="#ffffff" borderRadius={20} glowRadius={28} glowIntensity={0.5} glowColor="190 85 42" fillOpacity={0.12} colors={glow} className="h-full rounded-xl">
      {brief ? (
        <div className="flex h-full flex-col overflow-hidden rounded-[19px]">
          {course.photo ? <CoursePicture course={course} sizes={alone ? "(min-width: 1200px) 1136px, 95vw" : wide ? "(min-width: 1024px) 690px, (min-width: 768px) 50vw, 95vw" : "(min-width: 1024px) 460px, (min-width: 768px) 50vw, 95vw"} className={cn("aspect-[380/214]", wide && "lg:aspect-[2.715]")} /> : <div style={backdrop}><Drawing svg={svg} className={cn(waits, wide && "lg:aspect-[2.715] lg:[&>svg]:h-full")} /></div>}
          <div className="flex flex-1 flex-col p-6">{about}{link}</div>
        </div>
      ) : (
        // Picture beside the facts from 640px, so one whole course fits on a small laptop screen.
        <div className="flex h-full flex-col overflow-hidden rounded-[19px]">
          <div className="sm:grid sm:grid-cols-[42%_1fr]"><div className="relative" style={course.photo ? undefined : backdrop}><CoursePicture course={course} lazy sizes="(min-width: 1024px) 250px, (min-width: 640px) 42vw, 95vw" className="aspect-[380/214] sm:absolute! sm:inset-0 sm:aspect-auto" drawingClass="sm:[&>svg]:h-full" /></div><div className="p-5">{about}</div></div>
          <div className="flex flex-1 flex-col border-t p-5">
            <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">{course.topics.map(({ name }) => <li key={name} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />{name}</li>)}</ul>
            <p className="mt-4 text-muted-foreground"><strong className="text-foreground">Where it can lead: </strong>{course.career}</p>
            {link}
          </div>
        </div>
      )}
    </BorderGlow>
  );
}

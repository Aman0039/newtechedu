import Link from "next/link";
import { Check } from "lucide-react";
import SpotlightCard from "@/components/bits/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import type { Course } from "@/features/courses";

export function CourseCard({ course, brief = false }: { course: Course; brief?: boolean }) {
  const Title = brief ? "h3" : "h2"; // On the Courses page the cards come straight after the page title.
  return (
    <SpotlightCard theme="light" spotlightColor="#0891b2" intensity={0.5} proximity={0} className="flex h-full flex-col rounded-xl p-6 shadow-none">
      <div className="flex items-start justify-between gap-3"><Title className="text-2xl">{course.name}</Title>{course.badge && <Badge className="bg-accent text-accent-foreground">{course.badge}</Badge>}</div>
      <p className="mt-1 font-semibold text-primary">{course.duration}</p>
      <p className="mt-3 text-muted-foreground">{course.description}</p>
      {!brief && <><ul className="mt-5 grid gap-1.5">{course.topics.map((topic) => <li key={topic} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />{topic}</li>)}</ul><p className="mt-5 border-t pt-4 text-muted-foreground"><strong className="text-foreground">Where it can lead: </strong>{course.career}</p></>}
      <Link href="/#enquire" className="mt-auto inline-block self-start pt-5 font-semibold text-primary underline-offset-4 hover:underline">Ask about {course.name}</Link>
    </SpotlightCard>
  );
}
